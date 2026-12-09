import { LoaderUtils, LoadingManager } from 'three';
import type { InputFormat } from './types';

const modelFormats: readonly InputFormat[] = ['glb', 'gltf', 'obj', 'fbx', 'stl'];
const modelRoot = 'https://model-assets.invalid/';
const unavailableAsset = 'data:application/octet-stream;base64,';

export const companionExtensions = [
  '.mtl', '.bin', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.bmp', '.gif', '.tga', '.ktx2',
];

export function getExtension(name: string) {
  const separator = name.lastIndexOf('.');
  return separator === -1 ? '' : name.slice(separator + 1).toLowerCase();
}

export function getModelFormat(name: string) {
  const extension = getExtension(name);
  return modelFormats.find((format) => format === extension);
}

export function getFilePath(file: File) {
  return file.webkitRelativePath || file.name;
}

function getFileUrl(file: File) {
  return new URL(getFilePath(file).split('/').map(encodeURIComponent).join('/'), modelRoot).href;
}

function decodePath(path: string) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

function normalizeUrl(url: string, baseUrl: string) {
  const path = url.trim().replaceAll('\\', '/').replace(/^[a-z]:\//i, '/');
  return new URL(path, baseUrl).href;
}

function getUrlPath(url: string, baseUrl: string) {
  return decodePath(new URL(normalizeUrl(url, baseUrl)).pathname).replace(/^\/+/, '');
}

function getBasename(path: string) {
  return path.slice(path.lastIndexOf('/') + 1);
}

export function createModelAssets(model: File, companions: readonly File[]) {
  const manager = new LoadingManager();
  const baseUrl = LoaderUtils.extractUrlBase(getFileUrl(model));
  const filesByPath = new Map<string, File[]>();
  const filesByName = new Map<string, File[]>();
  const objectUrls = new Map<File, string>();
  const namesByUrl = new Map<string, string>();
  const missing = new Set<string>();
  const unreadable = new Set<string>();

  for (const file of companions) {
    const path = getFilePath(file).toLowerCase();
    const basename = getBasename(path);
    filesByPath.set(path, [...(filesByPath.get(path) ?? []), file]);
    filesByName.set(basename, [...(filesByName.get(basename) ?? []), file]);
  }

  function findFile(uri: string, relativeTo = baseUrl) {
    const path = getUrlPath(uri, relativeTo).toLowerCase();
    const matches = filesByPath.get(path) ?? filesByName.get(getBasename(path));
    return matches?.length === 1 ? matches[0] : undefined;
  }

  function reportMissing(uri: string) {
    missing.add(getUrlPath(uri, baseUrl));
  }

  function reportUnreadable(uri: string) {
    const name = namesByUrl.get(uri);
    unreadable.add(name ?? (/^(data:|blob:)/i.test(uri) ? 'embedded texture' : getUrlPath(uri, baseUrl)));
  }

  manager.onError = (uri) => {
    if (uri !== unavailableAsset) reportUnreadable(uri);
  };

  manager.setURLModifier((uri) => {
    if (/^(data:|blob:)/i.test(uri)) return uri;
    const file = findFile(uri);
    if (!file) {
      reportMissing(uri);
      return unavailableAsset;
    }
    let objectUrl = objectUrls.get(file);
    if (!objectUrl) {
      objectUrl = URL.createObjectURL(file);
      objectUrls.set(file, objectUrl);
      namesByUrl.set(objectUrl, file.name);
    }
    return objectUrl;
  });

  return {
    baseUrl,
    manager,
    findFile,
    reportMissing,
    reportUnreadable,
    resourceBase: (file: File) => LoaderUtils.extractUrlBase(getFileUrl(file)),
    getWarnings() {
      const warnings: string[] = [];
      if (missing.size) {
        warnings.push(`Missing companion files: ${[...missing].join(', ')}. Add these files with the model to restore its materials or textures.`);
      }
      if (unreadable.size) {
        warnings.push(`Some resources could not be read: ${[...unreadable].join(', ')}.`);
      }
      return warnings;
    },
    dispose() {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    },
  };
}
