import * as THREE from 'three';
import { createModelAssets, getExtension, getModelFormat } from './modelAssets';
import { computeModelStats, detectPbrMaterials, prepareObjectForExport } from './threeUtils';
import type { OutputFormat } from './types';

export interface ParsedModel {
  object: THREE.Object3D;
  animations: THREE.AnimationClip[];
  stats: ReturnType<typeof computeModelStats>;
  pbrDetected: boolean;
  warnings: string[];
}

type ModelAssets = ReturnType<typeof createModelAssets>;

async function parseGltf(buffer: ArrayBuffer, assets: ModelAssets) {
  const [{ GLTFLoader }, { DRACOLoader, DRACO_GLTF_CONFIG }, { KTX2Loader }, { MeshoptDecoder }] =
    await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js'),
      import('three/addons/loaders/KTX2Loader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
    ]);

  const draco = new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG);
  // The decoder fetches its own runtime assets. Only model texture URLs use the local resolver.
  const ktx2 = new KTX2Loader().setWorkerLimit(2);
  const loadKtx2 = ktx2.load.bind(ktx2);
  ktx2.load = (url, onLoad, onProgress, onError) => {
    loadKtx2(assets.manager.resolveURL(url), onLoad, onProgress, (error) => {
      assets.reportUnreadable(url);
      onError?.(error);
    });
  };
  const parseKtx2 = ktx2.parse.bind(ktx2);
  ktx2.parse = (data, onLoad, onError) => {
    parseKtx2(data, onLoad, (error) => {
      assets.reportUnreadable('blob:embedded');
      onError?.(error);
    });
  };
  // Transcode Basis textures to RGBA for both preview and CPU image export.
  ktx2.workerConfig = {
    astcSupported: false,
    astcHDRSupported: false,
    etc1Supported: false,
    etc2Supported: false,
    dxtSupported: false,
    bptcSupported: false,
    pvrtcSupported: false,
  };

  const loader = new GLTFLoader(assets.manager)
    .setDRACOLoader(draco)
    .setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => {
    const { buffers } = parser.json as { buffers?: { uri?: string }[] };
    for (const { uri } of buffers ?? []) {
      if (uri && !/^data:/i.test(uri) && !assets.findFile(uri)) {
        throw new Error(`Missing geometry buffer "${uri}". Select it together with the model.`);
      }
    }
    return { name: 'LocalModelAssets' };
  });

  try {
    const gltf = await loader.parseAsync(buffer, assets.baseUrl);
    return { object: gltf.scene, animations: gltf.animations };
  } finally {
    draco.dispose();
    ktx2.dispose();
  }
}

async function parseObj(text: string, companions: readonly File[], assets: ModelAssets) {
  const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
  const object = new OBJLoader(assets.manager).parse(text);
  const libraries = new Set<File>();
  const references = [...text.matchAll(/^[ \t]*mtllib[ \t]+([^\r\n]+)/gm)];
  for (const match of references) {
    const directive = match[1].split(/\s+#/, 1)[0].trim();
    const reference = directive.replace(/^"|"$/g, '');
    if (!reference) continue;
    const file = assets.findFile(reference);
    if (file) {
      libraries.add(file);
    } else {
      for (const path of directive.match(/"[^"]+"|[^"]+?\.mtl(?=\s|$)/gi) ?? [reference]) {
        const name = path.trim().replace(/^"|"$/g, '');
        const library = assets.findFile(name);
        if (library) libraries.add(library);
        else assets.reportMissing(name);
      }
    }
  }

  if (!references.length) {
    companions.filter((file) => getExtension(file.name) === 'mtl').forEach((file) => libraries.add(file));
  }

  if (libraries.size) {
    const { MTLLoader } = await import('three/addons/loaders/MTLLoader.js');
    const loader = new MTLLoader(assets.manager);
    const creators = await Promise.all([...libraries].map(async (file) =>
      loader.parse(await file.text(), assets.resourceBase(file))
    ));
    const creatorsByName = new Map(creators.flatMap((creator) =>
      Object.keys(creator.materialsInfo).map((name) => [name, creator] as const)
    ));
    const materialVariants = new Map<string, THREE.MeshPhongMaterial>();
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const applyMaterial = (material: THREE.Material) => {
        const resolved = creatorsByName.get(material.name)?.create(material.name);
        if (!(resolved instanceof THREE.MeshPhongMaterial)) return material;
        const vertexColors = child.geometry.hasAttribute('color');
        const flatShading = material instanceof THREE.MeshPhongMaterial && material.flatShading;
        const key = `${resolved.uuid}:${vertexColors}:${flatShading}`;
        const existing = materialVariants.get(key);
        if (existing) return existing;
        const meshMaterial = resolved.clone();
        meshMaterial.vertexColors = vertexColors;
        meshMaterial.flatShading = flatShading;
        materialVariants.set(key, meshMaterial);
        return meshMaterial;
      };
      child.material = Array.isArray(child.material)
        ? child.material.map(applyMaterial)
        : applyMaterial(child.material);
    });
  }
  return object;
}

function standardMaterial(material: THREE.Material) {
  if (!(material instanceof THREE.MeshPhongMaterial || material instanceof THREE.MeshLambertMaterial)) {
    return material;
  }
  const roughness = material instanceof THREE.MeshPhongMaterial
    ? Math.sqrt(2 / (Math.max(material.shininess, 0) + 2))
    : 1;
  return new THREE.MeshStandardMaterial({
    name: material.name,
    color: material.color,
    map: material.map,
    roughness,
    normalMap: material.normalMap,
    normalScale: material.normalScale,
    bumpMap: material.bumpMap,
    bumpScale: material.bumpScale,
    aoMap: material.aoMap,
    aoMapIntensity: material.aoMapIntensity,
    emissive: material.emissive,
    emissiveMap: material.emissiveMap,
    emissiveIntensity: material.emissiveIntensity,
    alphaMap: material.alphaMap,
    alphaTest: material.alphaTest,
    transparent: material.transparent,
    opacity: material.opacity,
    side: material.side,
    vertexColors: material.vertexColors,
    flatShading: material.flatShading,
  });
}

function readableTexture(texture: THREE.Texture) {
  const image = texture.image as { width?: number; height?: number; data?: Uint8Array } | null;
  if (!image?.width || !image.height) return null;
  if (texture.type !== THREE.UnsignedByteType || texture.format !== THREE.RGBAFormat) return texture;

  const rgba = texture instanceof THREE.CompressedTexture
    ? texture.mipmaps[0]?.data
    : texture instanceof THREE.DataTexture ? image.data : undefined;
  if (!rgba || rgba.length !== image.width * image.height * 4) return texture;

  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d');
  if (!context) return texture;
  context.putImageData(new ImageData(new Uint8ClampedArray(rgba), image.width, image.height), 0, 0);

  const result = withCanvasImage(texture, canvas);
  result.generateMipmaps = true;
  return result;
}

function withCanvasImage(texture: THREE.Texture, canvas: HTMLCanvasElement) {
  const result = new THREE.Texture().copy(texture);
  result.source = new THREE.Source(canvas);
  result.mipmaps = [];
  result.needsUpdate = true;
  return result;
}

function prepareMaterials(object: THREE.Object3D) {
  const materials = new Map<THREE.Material, THREE.Material>();
  const textures = new Map<THREE.Texture, THREE.Texture | null>();
  function prepare(material: THREE.Material) {
    const existing = materials.get(material);
    if (existing) return existing;
    const result = standardMaterial(material);
    for (const [key, value] of Object.entries(result)) {
      if (!(value instanceof THREE.Texture)) continue;
      if (!textures.has(value)) textures.set(value, readableTexture(value));
      Object.assign(result, { [key]: textures.get(value) });
    }
    materials.set(material, result);
    return result;
  }
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = Array.isArray(child.material) ? child.material.map(prepare) : prepare(child.material);
    }
  });
}

async function resizeGlbTextures(object: THREE.Object3D, maxSize: number) {
  const textures = new Map<THREE.Texture, THREE.Texture>();
  const materials = new Map<THREE.Material, THREE.Material>();

  function resize(texture: THREE.Texture) {
    const image = texture.image as (CanvasImageSource & { width: number; height: number }) | null;
    if (!image?.width || !image.height || texture instanceof THREE.DataTexture || texture instanceof THREE.CompressedTexture) {
      return texture;
    }
    const longestSide = Math.max(image.width, image.height);
    if (longestSide <= maxSize) return texture;

    const scale = maxSize / longestSide;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return texture;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return withCanvasImage(texture, canvas);
  }

  function prepare(material: THREE.Material) {
    if (materials.has(material)) return;
    let resizedMaterial = material;
    for (const [key, value] of Object.entries(material)) {
      if (!(value instanceof THREE.Texture)) continue;
      const resized = textures.get(value) ?? resize(value);
      textures.set(value, resized);
      if (resized !== value) {
        if (resizedMaterial === material) resizedMaterial = material.clone();
        Object.assign(resizedMaterial, { [key]: resized });
      }
    }
    materials.set(material, resizedMaterial);
  }

  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      if (Array.isArray(child.material)) child.material.forEach(prepare);
      else prepare(child.material);
    }
  });
  if ([...materials].every(([original, material]) => original === material)) return object;

  const { clone } = await import('three/addons/utils/SkeletonUtils.js');
  const exportObject = clone(object);
  const uuids: string[] = [];
  object.traverse((child) => uuids.push(child.uuid));
  let index = 0;
  exportObject.traverse((child) => {
    // Unnamed animated nodes can be targeted by UUID in the source tracks.
    child.uuid = uuids[index++];
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      child.material = Array.isArray(child.material)
        ? child.material.map((material) => materials.get(material) ?? material)
        : materials.get(child.material) ?? child.material;
    }
  });
  return exportObject;
}

export async function loadModel(file: File, companions: readonly File[] = []): Promise<ParsedModel> {
  const format = getModelFormat(file.name);
  const assets = createModelAssets(file, companions);
  // OBJ and FBX parsing returns before its texture loads finish.
  const resourcesReady = new Promise<void>((resolve) => { assets.manager.onLoad = resolve; });
  const source = 'model';
  assets.manager.itemStart(source);
  try {
    let object: THREE.Object3D;
    let animations: THREE.AnimationClip[] = [];
    try {
      if (format === 'glb' || format === 'gltf') {
        ({ object, animations } = await parseGltf(await file.arrayBuffer(), assets));
      } else if (format === 'obj' || format === 'fbx') {
        const { TGALoader } = await import('three/addons/loaders/TGALoader.js');
        assets.manager.addHandler(/\.tga$/i, new TGALoader(assets.manager));
        if (format === 'obj') {
          object = await parseObj(await file.text(), companions, assets);
        } else {
          const [{ FBXLoader }, buffer] = await Promise.all([
            import('three/addons/loaders/FBXLoader.js'),
            file.arrayBuffer(),
          ]);
          object = new FBXLoader(assets.manager).parse(buffer, assets.baseUrl);
          animations = object.animations;
        }
      } else if (format === 'stl') {
        const [{ STLLoader }, buffer] = await Promise.all([
          import('three/addons/loaders/STLLoader.js'),
          file.arrayBuffer(),
        ]);
        const geometry = new STLLoader().parse(buffer);
        const hasColors = geometry.hasAttribute('color');
        const opacity = 'alpha' in geometry && typeof geometry.alpha === 'number' ? geometry.alpha : 1;
        const material = new THREE.MeshStandardMaterial({
          color: hasColors ? 0xffffff : 0x64748b,
          roughness: 0.35,
          metalness: 0.25,
          side: THREE.DoubleSide,
          vertexColors: hasColors,
          opacity,
          transparent: opacity < 1,
        });
        object = new THREE.Mesh(geometry, material);
        object.name = 'STL_Mesh';
      } else {
        throw new Error('Select a supported 3D model file.');
      }
    } finally {
      assets.manager.itemEnd(source);
    }
    await resourcesReady;

    if (!object) throw new Error('The file has no default 3D scene.');
    prepareObjectForExport(object);
    prepareMaterials(object);
    const stats = computeModelStats(object, file.size);
    if (stats.vertices === 0 && !object.getObjectByProperty('isLine', true) && !object.getObjectByProperty('isPoints', true)) {
      throw new Error('The file does not contain any geometry to convert.');
    }
    return { object, animations, stats, pbrDetected: detectPbrMaterials(object), warnings: assets.getWarnings() };
  } finally {
    assets.dispose();
  }
}

export async function exportModel(
  model: ParsedModel,
  filename: string,
  targetFormat: OutputFormat,
  maxTextureSize: number
) {
  const { object, animations } = model;
  const outputFileName = `${filename.replace(/\.[^/.]+$/, '')}.${targetFormat}`;
  let blob: Blob;
  const warnings = [...model.warnings];

  if (targetFormat === 'usdz') {
    if (model.stats.triangles === 0) throw new Error('USDZ requires a triangle mesh. Choose GLB for points or lines.');
    let hasDeformation = false;
    object.traverse((child) => {
      if (child instanceof THREE.SkinnedMesh || (child instanceof THREE.Mesh && child.morphTargetInfluences?.length)) {
        hasDeformation = true;
      }
    });
    if (hasDeformation) {
      warnings.push('USDZ exports the base mesh. Choose GLB to keep skinning or morph targets.');
    }
    if (animations.length > 1) {
      warnings.push('USDZ exports object motion from the first animation clip. Choose GLB to keep all clips.');
    }
    const { USDZExporter } = await import('three/addons/exporters/USDZExporter.js');
    const buffer = await new USDZExporter().parseAsync(object, {
      quickLookCompatible: true,
      maxTextureSize,
      animations: animations.slice(0, 1),
    });
    blob = new Blob([buffer], { type: 'model/vnd.usdz+zip' });
  } else {
    const [{ GLTFExporter }, exportObject] = await Promise.all([
      import('three/addons/exporters/GLTFExporter.js'),
      resizeGlbTextures(object, maxTextureSize),
    ]);
    const buffer = await new GLTFExporter().parseAsync(exportObject, {
      binary: true,
      maxTextureSize,
      animations,
    });
    if (!(buffer instanceof ArrayBuffer)) throw new Error('The exporter did not produce a binary GLB.');
    blob = new Blob([buffer], { type: 'model/gltf-binary' });
  }

  return { blob, outputFileName, warnings };
}
