'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Download,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ChevronDown,
  QrCode,
  FileCheck2,
  RotateCcw,
} from 'lucide-react';
import type { ToolConfig, ConversionState, OutputFormat } from '../lib/types';
import type { ParsedModel } from '../lib/converter';
import { companionExtensions, getFilePath, getModelFormat } from '../lib/modelAssets';
import { getSampleModel, createReferenceSneaker } from '../lib/sampleModels';
import { trackEvent } from '../lib/analytics';
import ThreeCanvas from './ThreeCanvas';
import ModelStatsBadge from './ModelStatsBadge';
import ArPreviewerMockup from './ArPreviewerMockup';
import AdSenseSidebar from './AdSenseSidebar';
import { computeModelStats, detectPbrMaterials, formatBytes } from '../lib/threeUtils';

interface Props {
  config: ToolConfig;
}

type TextureResolution = 512 | 1024 | 2048;

interface ModelSelection {
  file: File;
  companions: File[];
}

export default function ConverterWorkspace({ config }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previousDownloadUrlRef = useRef<string | undefined>(undefined);
  const parsedModelRef = useRef<ParsedModel | null>(null);
  const operationRef = useRef(0);
  const busyRef = useRef(false);

  const [selection, setSelection] = useState<ModelSelection | null>(null);
  const [preview, setPreview] = useState<Pick<ParsedModel, 'object' | 'pbrDetected'> | null>(null);
  const [conversionState, setConversionState] = useState<ConversionState>({
    phase: 'idle',
    progress: 0,
    statusMessage: '',
  });
  const [isDragOver, setIsDragOver] = useState(false);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>(
    config.outputExtension.slice(1) as OutputFormat
  );
  const [textureQuality, setTextureQuality] = useState<TextureResolution>(1024);
  const [showQrModal, setShowQrModal] = useState(false);

  const revokePreviousUrl = useCallback(() => {
    if (previousDownloadUrlRef.current) {
      URL.revokeObjectURL(previousDownloadUrlRef.current);
      previousDownloadUrlRef.current = undefined;
    }
  }, []);

  const cancelOperation = useCallback(() => {
    operationRef.current++;
    busyRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      cancelOperation();
      revokePreviousUrl();
    };
  }, [cancelOperation, revokePreviousUrl]);

  const showSamplePreview = useCallback(() => {
    const object = createReferenceSneaker();
    setPreview({ object, pbrDetected: detectPbrMaterials(object) });
    setConversionState({
      phase: 'idle',
      progress: 0,
      statusMessage: '',
      stats: computeModelStats(object),
    });
  }, []);

  // The preview uses browser APIs, so initialize it after hydration.
  useEffect(() => {
    const operation = operationRef.current;
    const frame = requestAnimationFrame(() => {
      if (operation === operationRef.current) showSamplePreview();
    });
    return () => cancelAnimationFrame(frame);
  }, [showSamplePreview]);

  async function runOperation(
    stage: 'parse' | 'export',
    action: (operation: number) => Promise<void>
  ) {
    if (busyRef.current) return;
    busyRef.current = true;
    const operation = ++operationRef.current;
    try {
      await action(operation);
    } catch (error) {
      if (operation !== operationRef.current) return;
      setConversionState((previous) => ({
        ...previous,
        phase: 'error',
        statusMessage: stage === 'parse' ? 'Failed to inspect model' : 'Conversion failed',
        errorMessage: error instanceof Error ? error.message : 'Could not process this model.',
      }));
      trackEvent('conversion_failed', { tool_id: config.id, stage });
    } finally {
      if (operation === operationRef.current) busyRef.current = false;
    }
  }

  async function inspectModel(upload: ModelSelection, isSample: boolean, operation: number) {
    const { file, companions } = upload;
    revokePreviousUrl();
    parsedModelRef.current = null;
    setSelection(upload);
    setPreview(null);
    setConversionState({
      phase: 'reading',
      progress: 15,
      statusMessage: `Reading ${file.name} and its assets…`,
    });

    const { loadModel } = await import('../lib/converter');
    const parsed = await loadModel(file, companions);
    if (operation !== operationRef.current) return null;
    parsedModelRef.current = parsed;
    setPreview(parsed);
    setConversionState({
      phase: 'idle',
      progress: 0,
      statusMessage: '',
      warnings: parsed.warnings,
      stats: parsed.stats,
    });
    trackEvent('file_loaded', {
      tool_id: config.id,
      extension: getModelFormat(file.name) ?? '',
      is_sample: isSample,
      file_size_kb: Math.round(file.size / 1024),
    });
    return parsed;
  }

  function handleFiles(files: File[]) {
    if (!files.length || busyRef.current) return;
    const modelFiles = files.filter((file) => getModelFormat(file.name));
    const model = modelFiles[0];
    const canAddCompanions = selection && getModelFormat(selection.file.name) !== 'stl';
    let upload: ModelSelection;
    if (modelFiles.length === 1 && config.acceptedFileTypes.includes(`.${getModelFormat(model.name)}`)) {
      upload = { file: model, companions: files.filter((file) => file !== model) };
    } else if (!modelFiles.length && canAddCompanions) {
      const companions = new Map([...selection.companions, ...files].map((file) => [getFilePath(file), file]));
      upload = { file: selection.file, companions: [...companions.values()] };
    } else {
      setConversionState((previous) => ({
        ...previous,
        errorMessage: `Select one model in a supported format (${config.acceptedFileTypes.join(', ')}).`,
      }));
      return;
    }

    const totalBytes = upload.file.size + upload.companions.reduce((total, file) => total + file.size, 0);
    if (totalBytes > config.maxFileSizeMB * 1024 * 1024) {
      setConversionState((previous) => ({
        ...previous,
        errorMessage: `The selected files total ${formatBytes(totalBytes)}. The limit is ${config.maxFileSizeMB} MB.`,
      }));
      return;
    }

    void runOperation('parse', (operation) => inspectModel(upload, false, operation).then(() => {}));
  }

  async function prepareSample(operation: number) {
    revokePreviousUrl();
    parsedModelRef.current = null;
    setSelection(null);
    setConversionState({ phase: 'reading', progress: 10, statusMessage: 'Preparing sample model…' });
    const file = await getSampleModel(config.id);
    return operation === operationRef.current ? { file, companions: [] } : null;
  }

  function handleLoadSample() {
    void runOperation('parse', async (operation) => {
      const sample = await prepareSample(operation);
      if (sample) await inspectModel(sample, true, operation);
    });
  }

  function handleReset() {
    cancelOperation();
    parsedModelRef.current = null;
    revokePreviousUrl();
    setSelection(null);
    showSamplePreview();
  }

  function handleStartConversion() {
    void runOperation('export', async (operation) => {
      let upload = selection;
      let parsed = parsedModelRef.current;
      if (!upload) {
        upload = await prepareSample(operation);
        if (upload) parsed = await inspectModel(upload, true, operation);
      }
      if (!upload || !parsed || operation !== operationRef.current) return;

      revokePreviousUrl();
      setConversionState({
        phase: 'exporting',
        progress: 80,
        statusMessage: `Packaging .${targetFormat.toUpperCase()}…`,
        stats: parsed.stats,
        warnings: parsed.warnings,
      });
      trackEvent('conversion_started', {
        tool_id: config.id,
        target_format: targetFormat,
        max_texture_size: textureQuality,
      });

      const { exportModel } = await import('../lib/converter');
      const result = await exportModel(parsed, upload.file.name, targetFormat, textureQuality);
      if (operation !== operationRef.current) return;

      const downloadUrl = URL.createObjectURL(result.blob);
      previousDownloadUrlRef.current = downloadUrl;
      setConversionState({
        phase: 'completed',
        progress: 100,
        statusMessage: 'Conversion completed!',
        downloadUrl,
        outputFileName: result.outputFileName,
        outputSize: result.blob.size,
        warnings: result.warnings,
        stats: parsed.stats,
      });
      trackEvent('conversion_completed', {
        tool_id: config.id,
        target_format: targetFormat,
        max_texture_size: textureQuality,
        output_size_kb: Math.round(result.blob.size / 1024),
        triangles: parsed.stats.triangles,
      });

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = result.outputFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      void import('canvas-confetti').then(({ default: confetti }) => confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f97316', '#3b82f6', '#10b981', '#6366f1'],
        disableForReducedMotion: true,
      })).catch(() => {});
    });
  }

  const activeFile = selection?.file;
  const supportsCompanions = config.id !== 'stl-to-glb';
  const isBusy = conversionState.phase === 'reading' || conversionState.phase === 'exporting';
  const cannotConvert = isBusy || (Boolean(selection) && !preview);
  const fileSizeText = conversionState.outputSize !== undefined
    ? formatBytes(conversionState.outputSize)
    : activeFile ? formatBytes(activeFile.size) : 'Sample Preview';

  return (
    <div className="w-full space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          handleFiles(Array.from(e.currentTarget.files ?? []));
          e.currentTarget.value = '';
        }}
        accept={[
          ...config.acceptedFileTypes,
          ...(supportsCompanions ? companionExtensions : []),
        ].join(',')}
        multiple={supportsCompanions}
        disabled={isBusy}
        className="hidden"
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-semibold text-blue-700 mb-2">
            {config.badge} · 100% Client-Side
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {config.title}
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            {config.description}
          </p>
        </div>

        {activeFile && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Workspace
          </button>
        )}
      </div>

      {/* 1. Drag & Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          handleFiles(Array.from(e.dataTransfer.files));
        }}
        onClick={() => {
          if (!isBusy) fileInputRef.current?.click();
        }}
        className={`group w-full rounded-2xl border-2 border-dashed bg-white p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ${
          isDragOver
            ? 'border-blue-500 bg-blue-50/60 scale-[1.005] shadow-[0_8px_24px_rgba(37,99,235,0.12)]'
            : 'border-gray-200 hover:border-blue-400 hover:bg-slate-50/70'
        }`}
      >
        <div className="flex flex-col items-center justify-center space-y-2.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 mb-1 transition-transform duration-200 group-hover:scale-105">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            </svg>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            {activeFile ? (
              <span className="inline-flex items-center gap-2 text-emerald-700">
                <FileCheck2 className="h-5 w-5" />
                {preview ? 'Loaded' : 'Selected'}: {activeFile.name} ({formatBytes(activeFile.size)})
              </span>
            ) : (
              `Drag & Drop ${config.inputExtension.toUpperCase()} file here (Max ${config.maxFileSizeMB}MB)`
            )}
          </h2>

          {supportsCompanions && (
            <p className="max-w-md text-xs text-gray-600">
              {selection?.companions.length
                ? `${selection.companions.length} companion ${selection.companions.length === 1 ? 'file' : 'files'} selected. `
                : ''}
              {config.id === 'obj-to-glb'
                ? 'Choose the OBJ with its MTL and texture files, or add them after selecting the OBJ.'
                : 'Choose the model with any companion material, texture, or buffer files it references.'}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <span className="text-xs text-gray-400 font-medium">or</span>
            <button
              type="button"
              disabled={isBusy}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 shadow-sm transition-all active:scale-95"
            >
              {supportsCompanions ? 'Choose Files' : 'Choose File'}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSample();
              }}
              className="rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/80 text-xs text-blue-700 font-semibold px-4 py-2.5 transition-colors"
            >
              Try Sample Model
            </button>
          </div>
        </div>
      </div>

      {/* 2. Middle Section: 3D Live Preview + Optimizer & Target */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive 3D Live Preview + Real Mesh Stats */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <ThreeCanvas
            object={preview?.object ?? null}
            fileSizeText={fileSizeText}
            pbrDetected={preview?.pbrDetected ?? false}
          />

          {conversionState.stats && (
            <ModelStatsBadge stats={conversionState.stats} />
          )}
        </div>

        {/* Right Column: Optimizer & Target */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
            <h3 className="text-base font-bold text-gray-900">
              Optimizer & Target
            </h3>

            {/* Target Format dropdown */}
            <div className="space-y-1.5">
              <label
                htmlFor="target-format-select"
                className="text-xs font-semibold text-gray-600"
              >
                Target Format
              </label>
              <div className="relative">
                <select
                  id="target-format-select"
                  disabled={isBusy}
                  value={targetFormat}
                  onChange={(e) => setTargetFormat(e.target.value as OutputFormat)}
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs focus:border-blue-500 focus:outline-none"
                >
                  <option value="usdz">.USDZ (Apple AR Quick Look)</option>
                  <option value="glb">.GLB (Web Standard glTF)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Texture Quality dropdown */}
            <div className="space-y-1.5">
              <label
                htmlFor="texture-quality-select"
                className="text-xs font-semibold text-gray-600"
              >
                Max Texture Resolution
              </label>
              <div className="relative">
                <select
                  id="texture-quality-select"
                  disabled={isBusy}
                  value={textureQuality}
                  onChange={(e) =>
                    setTextureQuality(Number(e.target.value) as TextureResolution)
                  }
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs focus:border-blue-500 focus:outline-none"
                >
                  <option value={1024}>1024px (Balanced / Web AR)</option>
                  <option value={2048}>2048px (High Detail)</option>
                  <option value={512}>512px (Ultra-light)</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Progress indicator when converting */}
            {isBusy && (
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-[11px] text-gray-600 font-medium">
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin text-orange-500" />
                    {conversionState.statusMessage}
                  </span>
                  <span>{conversionState.progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full bg-orange-500 transition-all duration-300"
                    style={{ width: `${conversionState.progress}%` }}
                  />
                </div>
              </div>
            )}

            {conversionState.warnings?.length ? (
              <ul className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900" role="status">
                {conversionState.warnings.map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            ) : null}

            {/* Completion banner with manual re-download */}
            {conversionState.phase === 'completed' && conversionState.downloadUrl && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Ready: {conversionState.outputFileName}
                  </span>
                  {conversionState.outputSize !== undefined && (
                    <span className="text-[11px] font-semibold bg-emerald-100 px-2 py-0.5 rounded-md">
                      {formatBytes(conversionState.outputSize)}
                    </span>
                  )}
                </div>
                <a
                  href={conversionState.downloadUrl}
                  download={conversionState.outputFileName}
                  onClick={() =>
                    trackEvent('file_downloaded', {
                      tool_id: config.id,
                      target_format: targetFormat,
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-3 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Again
                </a>
              </div>
            )}

            {/* Error banner if any */}
            {conversionState.errorMessage && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1" role="alert">
                <span className="font-bold flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                  Conversion Error
                </span>
                <p>{conversionState.errorMessage}</p>
              </div>
            )}

            {/* Big Orange Button */}
            <button
              type="button"
              disabled={cannotConvert}
              onClick={() => handleStartConversion()}
              className={`w-full rounded-xl py-3.5 px-4 text-sm font-bold text-white shadow-md transition-all active:scale-98 ${
                cannotConvert
                  ? 'bg-orange-400 cursor-not-allowed'
                  : 'bg-[#ff6b00] hover:bg-[#ea580c] shadow-orange-500/25'
              }`}
            >
              {isBusy ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Working…
                </span>
              ) : (
                `Convert & Download (.${targetFormat.toUpperCase()})`
              )}
            </button>

            {/* Secondary Button: Mobile AR Guide QR */}
            <button
              type="button"
              onClick={() => {
                const next = !showQrModal;
                setShowQrModal(next);
                trackEvent('ar_qr_toggled', {
                  tool_id: config.id,
                  open: next,
                });
              }}
              className="w-full rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <QrCode className="h-3.5 w-3.5 text-slate-600" />
              <span>{showQrModal ? 'Hide Mobile AR Guide' : 'Mobile AR Setup QR'}</span>
            </button>
          </div>

          {/* AR Phone Mockup & Real AdSense Slot (only active when configured) */}
          <div className="space-y-4">
            {showQrModal && (
              <div className="animate-in fade-in zoom-in-95 duration-200">
                <ArPreviewerMockup />
              </div>
            )}
            <AdSenseSidebar />
          </div>
        </div>
      </div>
    </div>
  );
}
