import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';
import {
  prepareObjectForExport,
  computeModelStats,
  detectPbrMaterials,
  downscaleSceneTextures,
} from './threeUtils';
import type { ConversionPhase, InputFormat, OutputFormat, ToolId } from './types';

export interface ParseResult {
  object: THREE.Object3D;
  stats: ReturnType<typeof computeModelStats>;
  pbrDetected: boolean;
}

export interface ConvertOptions {
  targetFormat?: OutputFormat;
  maxTextureSize?: 512 | 1024 | 2048;
}

export interface ConvertResult {
  blob: Blob;
  downloadUrl: string;
  outputFileName: string;
  outputSize: number;
  previewObject: THREE.Object3D;
  stats: ReturnType<typeof computeModelStats>;
  pbrDetected: boolean;
}

type ProgressCallback = (phase: ConversionPhase, pct: number, message: string) => void;

/**
 * Shared loader dispatch for GLB, glTF, OBJ, FBX, and STL buffers
 */
async function parseBufferToObject(
  buffer: ArrayBuffer,
  format: string
): Promise<THREE.Object3D> {
  if (format === 'glb' || format === 'gltf') {
    const loader = new GLTFLoader();
    const gltf = await loader.parseAsync(buffer, '');
    return gltf.scene || gltf.scenes[0];
  }
  if (format === 'obj') {
    const loader = new OBJLoader();
    const text = new TextDecoder().decode(buffer);
    return loader.parse(text);
  }
  if (format === 'fbx') {
    const loader = new FBXLoader();
    return loader.parse(buffer, '');
  }
  if (format === 'stl') {
    const loader = new STLLoader();
    const geometry = loader.parse(buffer);
    const material = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.35,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'STL_Mesh';
    const group = new THREE.Group();
    group.add(mesh);
    return group;
  }
  throw new Error(`Unsupported 3D file format: .${format}`);
}

/**
 * Parses an uploaded file into a Three.js Object3D for live 3D preview
 */
export async function parseModelForPreview(
  file: File | { name: string; buffer: ArrayBuffer },
  format: InputFormat
): Promise<ParseResult> {
  const buffer = 'buffer' in file ? file.buffer : await file.arrayBuffer();
  const fileSize = 'size' in file ? file.size : buffer.byteLength;

  const object = await parseBufferToObject(buffer, format);

  if (!object) {
    throw new Error('Failed to generate 3D scene from model data.');
  }

  prepareObjectForExport(object);
  const stats = computeModelStats(object, fileSize);
  const pbrDetected = detectPbrMaterials(object);

  return { object, stats, pbrDetected };
}

/**
 * Universal 3D client-side conversion pipeline
 */
export async function convert3DModel(
  toolId: ToolId,
  file: File | { name: string; buffer: ArrayBuffer },
  onProgress?: ProgressCallback,
  options?: ConvertOptions
): Promise<ConvertResult> {
  const fileName = file.name;
  const baseName = fileName.replace(/\.[^/.]+$/, '');
  const ext = fileName.split('.').pop()?.toLowerCase();
  const buffer = 'buffer' in file ? file.buffer : await file.arrayBuffer();
  const sourceSize = 'size' in file ? file.size : buffer.byteLength;

  const targetFormat: OutputFormat =
    options?.targetFormat ?? (toolId === 'glb-to-usdz' ? 'usdz' : 'glb');
  const maxTextureSize = options?.maxTextureSize ?? 1024;

  onProgress?.('reading', 15, 'Reading file into memory buffer...');
  await new Promise((r) => setTimeout(r, 40));

  let sceneObject: THREE.Object3D;
  let parsedStats: ReturnType<typeof computeModelStats>;
  let pbrDetected = false;

  try {
    onProgress?.('parsing', 35, 'Parsing 3D scene geometry & textures...');
    await new Promise((r) => setTimeout(r, 40));

    const fallbackFormat =
      toolId === 'glb-to-usdz' || toolId === '3d-viewer'
        ? 'glb'
        : toolId === 'obj-to-glb'
        ? 'obj'
        : toolId === 'fbx-to-glb'
        ? 'fbx'
        : toolId === 'stl-to-glb'
        ? 'stl'
        : '';

    const resolvedExt = ext || fallbackFormat;
    if (!resolvedExt) {
      throw new Error('Unsupported input extension: .unknown');
    }

    sceneObject = await parseBufferToObject(buffer, resolvedExt);

    if (!sceneObject) {
      throw new Error('Failed to parse 3D scene geometry from the uploaded file.');
    }

    onProgress?.(
      'optimizing',
      60,
      `Optimizing materials, normals, and ${maxTextureSize}px textures...`
    );
    prepareObjectForExport(sceneObject);
    downscaleSceneTextures(sceneObject, maxTextureSize);
    parsedStats = computeModelStats(sceneObject, sourceSize);
    pbrDetected = detectPbrMaterials(sceneObject);

    await new Promise((r) => setTimeout(r, 40));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to parse model';
    throw new Error(
      `Parsing Error: ${message}. Make sure your file is a valid 3D model and not corrupted.`
    );
  }

  onProgress?.('exporting', 80, `Packaging into .${targetFormat.toUpperCase()}...`);
  let resultBlob: Blob;
  let outputFileName: string;

  try {
    if (targetFormat === 'usdz') {
      const exporter = new USDZExporter();
      const exportScene = new THREE.Scene();
      exportScene.add(sceneObject.clone());

      const usdzArray = await exporter.parseAsync(exportScene, {
        quickLookCompatible: true,
        maxTextureSize,
      });

      resultBlob = new Blob([usdzArray], { type: 'model/vnd.usdz+zip' });
      outputFileName = `${baseName}.usdz`;
    } else {
      const exporter = new GLTFExporter();
      const exportGroup = sceneObject.clone();

      const glbBuffer = (await exporter.parseAsync(exportGroup, {
        binary: true,
        embedImages: true,
        onlyVisible: true,
      })) as ArrayBuffer;

      resultBlob = new Blob([glbBuffer], { type: 'model/gltf-binary' });
      outputFileName = `${baseName}.glb`;
    }

    onProgress?.('completed', 100, 'Conversion completed successfully!');

    const downloadUrl = URL.createObjectURL(resultBlob);

    return {
      blob: resultBlob,
      downloadUrl,
      outputFileName,
      outputSize: resultBlob.size,
      previewObject: sceneObject,
      stats: parsedStats,
      pbrDetected,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown export error';
    throw new Error(`Export Failed: ${message}`);
  }
}
