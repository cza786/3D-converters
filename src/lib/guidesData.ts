export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  relatedToolHref: string;
  relatedToolLabel: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    codeSnippet?: string;
  }[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'glb-vs-usdz-vs-fbx-vs-obj',
    title: 'GLB vs USDZ vs FBX vs OBJ: Which 3D Format Should You Use?',
    description:
      'A practical breakdown of GLB, USDZ, FBX, and Wavefront OBJ for web viewers, iOS AR Quick Look, e-commerce storefronts, and game engines.',
    category: '3D Format Standards',
    readTime: '6 min read',
    publishedAt: '2026-10-12',
    updatedAt: '2026-11-20',
    relatedToolHref: '/glb-to-usdz',
    relatedToolLabel: 'Open GLB to USDZ Converter',
    sections: [
      {
        heading: 'Why One 3D Format Does Not Fit Every Platform',
        paragraphs: [
          '3D asset pipelines span desktop DCC tools like Blender and Maya, real-time web engines such as Three.js, and native mobile augmented reality viewers. Choosing the wrong file container often results in slow page loads, missing textures, or broken AR previews on iOS.',
          'Understanding the trade-offs between GLB, USDZ, FBX, and OBJ helps teams deliver fast web experiences without maintaining redundant manual exports.',
        ],
      },
      {
        heading: 'GLB (Binary glTF 2.0): The Universal Web Standard',
        paragraphs: [
          'GLB is the single-file binary representation of the Khronos Group glTF 2.0 specification. It bundles geometry buffers, PBR materials, animations, and embedded PNG/JPEG/WebP textures into one compact binary file.',
        ],
        bullets: [
          'Best for Three.js, React Three Fiber, Babylon.js, <model-viewer>, and Android Scene Viewer.',
          'Stores GPU-friendly typed arrays so browsers parse scenes rapidly with minimal CPU overhead.',
          'Ideal target when converting legacy Wavefront OBJ or Autodesk FBX assets for web delivery.',
        ],
      },
      {
        heading: 'USDZ: Native Augmented Reality on iPhone, iPad, and Vision Pro',
        paragraphs: [
          'Developed by Pixar and Apple, USDZ is an uncompressed ZIP archive packaging Universal Scene Description (.usdc/.usda) geometry alongside textures. iOS Safari and Messages recognize USDZ natively via AR Quick Look without requiring a third-party app.',
        ],
        bullets: [
          'Required for native iOS AR Quick Look and Shopify AR previews on Safari.',
          'Supports metallic/roughness PBR workflows when exported with Apple Quick Look compatibility presets.',
          'Can be generated directly from an existing GLB asset inside the browser using Quick3DConvert.',
        ],
      },
      {
        heading: 'OBJ and FBX: Source Interchange Formats',
        paragraphs: [
          'Wavefront OBJ is a plain-text ASCII format dating back decades. While easy to inspect, large OBJ meshes bloat to tens of megabytes and lack native PBR metalness/roughness support. Autodesk FBX remains popular in Maya, 3ds Max, and game engines, but its proprietary binary/ASCII structure requires heavy runtime parsing on the web.',
          'For production websites, convert OBJ and FBX source files to GLB for web rendering, and generate a companion USDZ when iOS AR support is needed.',
        ],
      },
    ],
  },
  {
    slug: 'apple-ar-quick-look-shopify-usdz-guide',
    title: 'How to Prepare GLB & USDZ Models for Shopify and Apple AR Quick Look',
    description:
      'Step-by-step instructions to convert product models to USDZ, cap texture resolutions for mobile Safari, and embed AR Quick Look links cleanly.',
    category: 'E-Commerce & AR',
    readTime: '5 min read',
    publishedAt: '2026-10-18',
    updatedAt: '2026-11-22',
    relatedToolHref: '/glb-to-usdz',
    relatedToolLabel: 'Convert GLB to USDZ Now',
    sections: [
      {
        heading: 'Preparing Your Product Model for Mobile AR',
        paragraphs: [
          'Mobile browsers enforce strict memory budgets for WebGL and AR Quick Look. A product model that looks crisp on a workstation can crash mobile Safari if it ships with 4K textures or hundreds of thousands of triangles.',
          'Before exporting to USDZ, verify that your model uses real-world meter scale (1 Three.js unit = 1 meter), has centered pivot coordinates near the base of the object, and uses PBR Standard materials.',
        ],
        bullets: [
          'Target 1024px max texture resolution for fast mobile loading over cellular networks.',
          'Keep total triangle count under 100,000 triangles for e-commerce product viewers.',
          'Verify front-facing normals so thin surfaces do not disappear in Quick Look.',
        ],
      },
      {
        heading: 'Embedding USDZ with rel="ar" in HTML',
        paragraphs: [
          'On iOS and iPadOS, Safari automatically displays an AR badge and opens the native Quick Look viewer when a user taps an anchor tag containing rel="ar" wrapped around a preview thumbnail image.',
        ],
        codeSnippet: `<a rel="ar" href="/assets/sneaker.usdz">\n  <img src="/assets/sneaker-preview.png" alt="View sneaker in AR" width="320" height="320" />\n</a>`,
      },
      {
        heading: 'Supporting Both Android and iOS Storefronts',
        paragraphs: [
          'Because Android devices use GLB (via Google Scene Viewer or WebXR) while Apple devices require USDZ, serving both formats ensures every shopper gets native AR. With Quick3DConvert, you can inspect your GLB in the 3D viewport, choose 1024px texture resolution, and export a Quick Look-ready USDZ in seconds.',
        ],
      },
    ],
  },
  {
    slug: 'fix-missing-textures-obj-fbx-to-glb',
    title: 'Troubleshooting Missing Materials, Normals, and Scale in OBJ & FBX Conversions',
    description:
      'Learn why 3D models sometimes look flat, inside-out, or oversized after conversion and how to fix normals, double-sided materials, and transforms.',
    category: 'Troubleshooting',
    readTime: '5 min read',
    publishedAt: '2026-11-02',
    updatedAt: '2026-11-24',
    relatedToolHref: '/obj-to-glb',
    relatedToolLabel: 'Try OBJ to GLB Converter',
    sections: [
      {
        heading: '1. Flat or Faceted Shading on OBJ Meshes',
        paragraphs: [
          'Many CAD and 3D-scan exports omit vertex normal records (vn) from .obj files to save space. Without vertex normals, WebGL cannot interpolate surface curvature smoothly.',
          'Quick3DConvert supplies missing normals when loading the OBJ. Exporting vertex normals from your 3D editor gives you control over smooth shading and hard edges.',
        ],
      },
      {
        heading: '2. Invisible Faces & Inverted Winding Order',
        paragraphs: [
          'If parts of your converted mesh look transparent from certain angles, the source geometry likely has inverted face normals or mixed winding order. Inspecting the model in wireframe and orbit view before downloading helps catch these issues early.',
        ],
        bullets: [
          'In Blender, run Mesh > Normals > Recalculate Outside (Shift+N) before exporting.',
          'Enable double-sided rendering for single-plane foliage, labels, or fabric panels.',
          'Apply scale and rotation transforms (Ctrl+A in Blender) so bounding boxes stay consistent.',
        ],
      },
      {
        heading: '3. External Materials, Textures, and Buffers',
        paragraphs: [
          'Choose an OBJ together with its linked MTL and texture files. For an FBX, include any separate texture images. For a glTF, include the .bin files and textures it references. The converter reads these companion files locally and reports missing resources.',
        ],
      },
    ],
  },
  {
    slug: 'optimize-3d-models-webgl-performance',
    title: 'Optimizing 3D Models for WebGL: Texture Sizing, Triangle Budgets, and Core Web Vitals',
    description:
      'Practical guidelines to shrink 3D file sizes, prevent main-thread stalls, and keep interactive 3D canvases responsive on mobile and desktop.',
    category: 'WebGL Performance',
    readTime: '6 min read',
    publishedAt: '2026-11-10',
    updatedAt: '2026-11-25',
    relatedToolHref: '/fbx-to-glb',
    relatedToolLabel: 'Open FBX to GLB Converter',
    sections: [
      {
        heading: 'Why Texture Dimensions Dominate 3D File Size',
        paragraphs: [
          'In most real-world GLB and USDZ files, geometry accounts for less than 20% of the total download size—image textures make up the rest. Dropping a set of 4096×4096 PBR maps down to 1024×1024 reduces pixel count by 16× with minimal visual difference on phone or laptop screens.',
        ],
        bullets: [
          'Use 512px textures for small background props, icons, or ultra-light previews.',
          'Use 1024px textures as the default sweet spot for e-commerce and interactive web showcases.',
          'Reserve 2048px textures for hero close-up inspection where fine surface grain matters.',
        ],
      },
      {
        heading: 'Keep Draw Calls and Mesh Counts Low',
        paragraphs: [
          'Every separate mesh with a unique material triggers an extra WebGL draw call. Merging static meshes that share a material in your 3D editor dramatically boosts frame rates on mobile GPUs.',
        ],
      },
      {
        heading: 'Checking Stats Before Publishing',
        paragraphs: [
          'Always inspect triangle count, vertex count, mesh count, and bounding box dimensions in the Quick3DConvert stats panel before deploying an asset to production.',
        ],
      },
    ],
  },
  {
    slug: 'stl-to-glb-cad-3d-printing-web',
    title: 'How to Convert STL 3D Printing & CAD Files to GLB for WebGL and AR',
    description:
      'Turn raw binary or ASCII STL meshes from Fusion 360, SolidWorks, or slicers into compact, PBR-shaded GLB and USDZ files for web embeds and iOS AR.',
    category: 'CAD & 3D Printing',
    readTime: '5 min read',
    publishedAt: '2026-11-18',
    updatedAt: '2026-11-25',
    relatedToolHref: '/stl-to-glb',
    relatedToolLabel: 'Open STL to GLB Converter',
    sections: [
      {
        heading: 'Why Raw STL Files Are Not Ideal for the Web',
        paragraphs: [
          'STL (Stereolithography) was built for 3D printers and rapid prototyping. It stores a raw list of unindexed triangles and facet normals—without materials, texture coordinates, or scene hierarchy.',
          'Because web viewers like Three.js and Google <model-viewer> rely on glTF/GLB for fast GPU uploads and PBR shading, converting STL to GLB makes CAD and 3D-print models dramatically easier to showcase online.',
        ],
      },
      {
        heading: 'Watch Out for Millimeter Scale from CAD Exports',
        paragraphs: [
          'Many CAD applications export STL files in millimeters (so a 200mm bracket loads as 200 units wide), whereas glTF and AR Quick Look interpret 1 unit as 1 meter.',
        ],
        bullets: [
          'Inspect the X/Y/Z bounding box dimensions in Quick3DConvert before publishing to production.',
          'If your CAD model is exported in millimeters, scale it by 0.001 in Blender or your Three.js scene wrapper for true-to-life AR sizing.',
          'Convert directly to .usdz from the target selector if you want to preview a prototype on an iPhone via AR Quick Look.',
        ],
      },
    ],
  },
  {
    slug: 'inspect-glb-obj-fbx-polycount-online',
    title: 'How to Check 3D Model Triangle Count, Normals, and Dimensions Online',
    description:
      'Audit GLB, glTF, OBJ, FBX, and STL assets directly in your browser to verify polycounts, wireframe topology, PBR materials, and scale before shipping.',
    category: 'QA & Inspection',
    readTime: '4 min read',
    publishedAt: '2026-11-21',
    updatedAt: '2026-11-25',
    relatedToolHref: '/3d-viewer',
    relatedToolLabel: 'Open 3D Model Viewer',
    sections: [
      {
        heading: 'Pre-Flight Checks Before Deploying 3D to Production',
        paragraphs: [
          'Broken normals, bloated mesh counts, and wrong bounding-box dimensions are the top reasons 3D embeds look wrong or stall mobile browsers. A quick browser-based inspection catches these problems in seconds without opening a heavy DCC suite.',
        ],
        bullets: [
          'Triangle Count: Aim under 100k triangles for interactive e-commerce and mobile AR scenes.',
          'Mesh Count: High mesh counts increase WebGL draw calls—merge static parts when possible.',
          'Wireframe Toggle: Reveals hidden interior faces, messy booleans, and non-uniform tessellation.',
        ],
      },
      {
        heading: 'Checking PBR Materials and Studio Lighting',
        paragraphs: [
          'Switch between Dark, Slate, and Studio Light canvas backgrounds to verify that metallic and rough surfaces react naturally to studio key, fill, and rim lighting before exporting.',
        ],
      },
    ],
  },
  {
    slug: 'private-client-side-3d-conversion-nda',
    title: 'Why Client-Side 3D Conversion Matters for NDA, CAD, and E-Commerce Assets',
    description:
      'Learn how browser-local WebGL processing protects unreleased product designs, proprietary CAD geometry, and client 3D models from third-party server uploads.',
    category: 'Privacy & Architecture',
    readTime: '4 min read',
    publishedAt: '2026-11-23',
    updatedAt: '2026-11-25',
    relatedToolHref: '/glb-to-usdz',
    relatedToolLabel: 'Try Private GLB to USDZ',
    sections: [
      {
        heading: 'The Hidden Risk of Cloud File Converters',
        paragraphs: [
          'Most free online 3D converters upload your .glb, .fbx, or .stl file to a remote server, process it in a queued worker, and retain temporary copies on cloud storage. For unreleased hardware prototypes, footwear launches, or NDA game assets, uploading source geometry externally can violate security policies.',
        ],
      },
      {
        heading: 'How Quick3DConvert Keeps Every Byte Local',
        paragraphs: [
          'Quick3DConvert runs Three.js loaders, HTML5 Canvas texture downscaling, and binary glTF/USDZ exporters completely inside your browser tab memory. Once the page loads, zero geometry or texture bytes ever leave your device.',
        ],
        bullets: [
          'No upload queues or bandwidth limits waiting on 50 MB+ meshes.',
          'Works cleanly for agency QA, industrial designers, and Shopify merchants handling pre-launch SKUs.',
        ],
      },
    ],
  },
  {
    slug: 'convert-obj-with-mtl-textures-to-glb',
    title: 'How to Convert OBJ with MTL & Textures to GLB (Without Losing Materials)',
    description:
      'Step-by-step guide to converting Wavefront OBJ files with companion MTL materials and PNG/JPEG textures into a single binary GLB for Three.js, WebGL, and Shopify.',
    category: 'OBJ to GLB Workflow',
    readTime: '5 min read',
    publishedAt: '2026-12-22',
    updatedAt: '2026-12-22',
    relatedToolHref: '/obj-to-glb',
    relatedToolLabel: 'Open OBJ to GLB Converter',
    sections: [
      {
        heading: 'Why OBJ Files Often Lose Textures During Conversion',
        paragraphs: [
          'Unlike binary GLB, a Wavefront .obj file only stores 3D vertex positions, UV coordinates, and normals. Material definitions live in a separate .mtl file, and surface images (diffuse, normal, roughness maps) are stored as external .png or .jpg files.',
          'If you upload or select only the .obj file by itself, the converter cannot resolve the referenced materials and your exported model will appear plain gray.',
        ],
      },
      {
        heading: 'How to Package OBJ + MTL + Textures into One GLB',
        paragraphs: [
          'With Quick3DConvert, you can bundle everything into a single self-contained .glb file directly in your browser without uploading proprietary assets to any server.',
        ],
        bullets: [
          'Select your .obj, its matching .mtl file, and all referenced texture images together in the file picker (or drag and drop them all at once).',
          'Inspect the live WebGL preview to confirm diffuse colors, UV mapping, and vertex normals look right.',
          'Choose a texture resolution cap (1024px is ideal for mobile web and Shopify) and export to binary .glb.',
        ],
      },
      {
        heading: 'Loading Your Converted GLB in Three.js or <model-viewer>',
        paragraphs: [
          'Once packaged as a binary .glb, your model loads in a single HTTP request with GPU-ready buffers and embedded textures:',
        ],
        codeSnippet: `import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
loader.load('/models/converted-asset.glb', (gltf) => {
  scene.add(gltf.scene);
});`,
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}
