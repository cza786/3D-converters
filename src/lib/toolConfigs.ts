import { ToolConfig, ToolId } from './types';

export const TOOL_CONFIGS: Record<ToolId, ToolConfig> = {
  'glb-to-usdz': {
    id: 'glb-to-usdz',
    title: 'GLB to USDZ Converter',
    shortTitle: 'GLB to USDZ',
    badge: 'Apple AR Quick Look',
    accentColor: {
      primary: 'from-blue-600 to-indigo-600',
      secondary: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      border: 'hover:border-blue-500/50',
      glow: 'group-hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]',
      text: 'text-blue-400',
      lightBg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    inputExtension: '.glb, .gltf',
    outputExtension: '.usdz',
    acceptedFileTypes: ['.glb', '.gltf'],
    maxFileSizeMB: 150,
    description:
      'Convert 3D GLB and glTF models directly into Apple USDZ format for instant AR Quick Look viewing on iPhone, iPad, Mac, and Apple Vision Pro.',
    metaDescription:
      'Free client-side GLB to USDZ converter. Transform GLTF / GLB 3D files to Apple AR Quick Look USDZ format in your browser. 100% private, no file uploads.',
    iconName: 'Apple',
    highlights: [
      'iOS AR Quick Look compatible',
      'Embedded PBR materials & textures',
      'Reads Draco, Meshopt, and Basis/KTX2 assets',
      'Zero server upload (100% Client-side)',
      'Inspect before downloading in 3D',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Select your GLB or glTF',
        description: 'Choose your .glb or .gltf from disk. Include any .bin or image files the model references.',
      },
      {
        step: 2,
        title: 'Interactive 3D Inspection',
        description: 'Examine the live 3D preview using Orbit controls. Rotate, zoom, inspect wireframe mode, and check triangle and vertex counts.',
      },
      {
        step: 3,
        title: 'Instant Client-Side Conversion',
        description: 'Click Convert to USDZ. Our client-side Three.js engine packs geometry and textures into an Apple-compatible USDZ archive.',
      },
      {
        step: 4,
        title: 'Download & View in AR',
        description: 'Download the .usdz file immediately. Airdrop or open on any iPhone or iPad to view your model placed in real-world augmented reality.',
      },
    ],
    faqs: [
      {
        question: 'Can I view the generated USDZ model directly on an iPhone or iPad?',
        answer:
          'Yes! Apple iOS natively supports USDZ via AR Quick Look. You can Airdrop the downloaded .usdz file to an iPhone/iPad, send it via iMessage, or host it on a website with an <a rel="ar"> link to launch augmented reality without installing any app.',
      },
      {
        question: 'Does this converter preserve textures and materials?',
        answer:
          'Yes. The USDZ exporter packages standard PBR textures, diffuse colors, roughness, and metalness maps directly into the USDZ archive using Apple QuickLook compatibility presets.',
      },
      {
        question: 'What happens to animations in USDZ?',
        answer:
          'USDZ includes object motion from the first animation clip. Choose GLB to keep skeletal animation, morph targets, and additional clips.',
      },
      {
        question: 'Are my proprietary 3D CAD/model files uploaded to any servers?',
        answer:
          'No. Everything runs strictly inside your local browser using client-side WebAssembly and WebGL Three.js routines. Your 3D models never touch any external server.',
      },
      {
        question: 'What is the difference between GLB and USDZ?',
        answer:
          'GLB (binary glTF) is the universal open standard for WebGL, Three.js, and Android 3D. USDZ (Universal Scene Description Zip) is Apple and Pixar’s format optimized specifically for iOS AR Quick Look and macOS preview.',
      },
    ],
  },
  'obj-to-glb': {
    id: 'obj-to-glb',
    title: 'OBJ to GLB Converter',
    shortTitle: 'OBJ to GLB',
    badge: 'Web 3D Standard',
    accentColor: {
      primary: 'from-emerald-600 to-teal-600',
      secondary: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      border: 'hover:border-emerald-500/50',
      glow: 'group-hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]',
      text: 'text-emerald-400',
      lightBg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    inputExtension: '.obj',
    outputExtension: '.glb',
    acceptedFileTypes: ['.obj'],
    maxFileSizeMB: 150,
    description:
      'Convert Wavefront OBJ meshes and their companion materials and textures into a single GLB for Three.js, WebGL, and games.',
    metaDescription:
      'Convert Wavefront OBJ + MTL textures to binary GLB online for free. 100% private client-side 3D converter in your browser for Three.js, WebGL, Blender & Shopify.',
    iconName: 'Box',
    highlights: [
      'Converts Wavefront OBJ to binary GLB',
      'Loads linked MTL materials and textures',
      'Packages geometry and textures in one file',
      'Ready for WebGL, Three.js & game engines',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Select your OBJ and its assets',
        description: 'Choose the .obj, any referenced .mtl files, and the texture images. The converter reads them directly from your disk.',
      },
      {
        step: 2,
        title: 'Inspect in 3D Real-time',
        description: 'Verify your geometry, inspect polygon topology with wireframe mode, and review bounding box measurements.',
      },
      {
        step: 3,
        title: 'Automatic Normal Calculation & Export',
        description: 'The converter computes vertex normals, prepares standard PBR materials, and packages the model into single-file binary GLB.',
      },
      {
        step: 4,
        title: 'Download GLB',
        description: 'Download the GLB with embedded geometry and supported textures. File size depends on the mesh and chosen texture resolution.',
      },
    ],
    faqs: [
      {
        question: 'Why should I convert OBJ to GLB?',
        answer:
          'GLB stores geometry in binary buffers and can embed materials and textures in one file for web viewers.',
      },
      {
        question: 'Does the converter calculate vertex normals if missing?',
        answer:
          'Yes. The converter supplies normals when the OBJ has no explicit vertex normals.',
      },
      {
        question: 'Can I use the converted GLB in Three.js or React Three Fiber?',
        answer:
          'Absolutely! GLB is the gold standard for Three.js (`GLTFLoader`), React Three Fiber (`useGLTF`), Babylon.js, Blender, and Unity WebGL.',
      },
      {
        question: 'What if my OBJ references external MTL or image textures?',
        answer:
          'Select the referenced MTL files and texture images with your OBJ. If a companion file is missing, the workspace shows which file to add and lets you inspect the available geometry.',
      },
      {
        question: 'Is there a file size limit or server upload when converting OBJ to GLB?',
        answer:
          'You can convert OBJ files up to 150 MB directly in your browser memory. Nothing is uploaded to any server, so your 3D models and textures remain 100% private.',
      },
      {
        question: 'Will the converted GLB work in Shopify, Blender, and Unity?',
        answer:
          'Yes. The exported binary .glb follows the Khronos glTF 2.0 specification and imports cleanly into Shopify 3D/AR, Blender, Unity, Unreal Engine, Godot, and <model-viewer>.',
      },
    ],
  },
  'fbx-to-glb': {
    id: 'fbx-to-glb',
    title: 'FBX to GLB Converter',
    shortTitle: 'FBX to GLB',
    badge: 'Autodesk to WebGL',
    accentColor: {
      primary: 'from-violet-600 to-purple-600',
      secondary: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
      border: 'hover:border-violet-500/50',
      glow: 'group-hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]',
      text: 'text-violet-400',
      lightBg: 'bg-violet-50 dark:bg-violet-950/30',
    },
    inputExtension: '.fbx',
    outputExtension: '.glb',
    acceptedFileTypes: ['.fbx'],
    maxFileSizeMB: 150,
    description:
      'Convert Autodesk Filmbox FBX 3D models into clean binary GLB files. Perfect for moving game assets from Maya, 3ds Max, or Blender directly to the web.',
    metaDescription:
      'Free client-side FBX to GLB converter. Turn Autodesk FBX models into lightweight GLB files in your browser. Fast, 100% private, no cloud uploads.',
    iconName: 'Layers',
    highlights: [
      'Parses binary & ASCII FBX models',
      'Preserves supported animation clips and skins in GLB',
      'Instant interactive 3D inspection',
      'Zero cloud storage or third-party tracking',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Select your FBX file',
        description: 'Choose a supported binary or ASCII FBX. Include separate texture images if the FBX references them.',
      },
      {
        step: 2,
        title: 'Examine in 3D Live Viewer',
        description: 'Inspect materials, check vertex counts, toggle turntable rotation, and verify model scaling in the viewport.',
      },
      {
        step: 3,
        title: 'Export to Binary GLB',
        description: 'Package the FBX hierarchy, materials, and supported animation clips into a binary GLB in your browser.',
      },
      {
        step: 4,
        title: 'Download & Deploy',
        description: 'Get your game or web-ready GLB asset in 1 click, ready for Three.js, Godot, Unreal, or WebGL viewers.',
      },
    ],
    faqs: [
      {
        question: 'Which FBX versions are supported?',
        answer:
          'The converter supports both modern Binary FBX (version 6.4 through 7.5) and ASCII FBX format (version 7.0+), which encompasses the vast majority of exports from Blender, Autodesk Maya, 3ds Max, and Mixamo.',
      },
      {
        question: 'Why convert FBX to GLB instead of using FBX directly on the web?',
        answer:
          'GLB packages the model in a single glTF 2.0 file that web viewers such as Three.js and <model-viewer> can load directly.',
      },
      {
        question: 'Does the converter handle model hierarchy and scaling?',
        answer:
          'Yes! Our loader respects transform hierarchies and automatically calculates scene bounding boxes to frame the camera correctly and output consistent scale coordinates.',
      },
    ],
  },
  'stl-to-glb': {
    id: 'stl-to-glb',
    title: 'STL to GLB Converter',
    shortTitle: 'STL to GLB',
    badge: 'CAD & 3D Print to Web',
    accentColor: {
      primary: 'from-amber-500 to-orange-600',
      secondary: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      border: 'hover:border-amber-500/50',
      glow: 'group-hover:shadow-[0_0_30px_rgba(245,158,11,0.2)]',
      text: 'text-amber-400',
      lightBg: 'bg-amber-50 dark:bg-amber-950/30',
    },
    inputExtension: '.stl',
    outputExtension: '.glb',
    acceptedFileTypes: ['.stl'],
    maxFileSizeMB: 150,
    description:
      'Convert binary and ASCII STL meshes from CAD and 3D printing tools into GLB files with a PBR material for web viewers.',
    metaDescription:
      'Free client-side STL to GLB converter. Transform binary and ASCII STL CAD or 3D printing meshes into web-ready GLB files in your browser with zero uploads.',
    iconName: 'Cpu',
    highlights: [
      'Supports binary & ASCII .stl files',
      'Applies clean PBR Standard materials',
      'Preserves STL facets and dimensions',
      '100% private for CAD & NDA prototypes',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Load your STL file',
        description:
          'Drag and drop any binary or ASCII .stl model from SolidWorks, Fusion 360, Tinkercad, or a slicer directly into the browser.',
      },
      {
        step: 2,
        title: 'Inspect Mesh & Dimensions',
        description:
          'Review triangle count, wireframe topology, and bounding box dimensions in the live WebGL viewport.',
      },
      {
        step: 3,
        title: 'Assign PBR Material & Package',
        description:
          'The converter keeps your STL triangle geometry and packages it with normals and a material in a binary GLB container.',
      },
      {
        step: 4,
        title: 'Download GLB or USDZ',
        description:
          'Export a web-ready .glb for Three.js and <model-viewer>, or switch the target dropdown to .usdz for iOS AR Quick Look.',
      },
    ],
    faqs: [
      {
        question: 'Does this support both binary and ASCII STL files?',
        answer:
          'Yes! Our Three.js STLLoader automatically detects and parses both compact binary STL files and human-readable ASCII STL exports.',
      },
      {
        question: 'Why convert STL to GLB for websites and storefronts?',
        answer:
          'GLB adds a PBR material and works directly with Three.js and <model-viewer>. Small binary STL files can grow because GLB includes material and scene metadata.',
      },
      {
        question: 'Are proprietary CAD or prototype STL files uploaded anywhere?',
        answer:
          'Never. All parsing and GLB packaging happen strictly inside your browser memory, making it safe for confidential engineering and NDA prototypes.',
      },
    ],
  },
  '3d-viewer': {
    id: '3d-viewer',
    title: 'Online 3D Model Viewer & Inspector',
    shortTitle: '3D Viewer',
    badge: 'GLB · OBJ · FBX · STL',
    accentColor: {
      primary: 'from-cyan-600 to-blue-600',
      secondary: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      border: 'hover:border-cyan-500/50',
      glow: 'group-hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]',
      text: 'text-cyan-400',
      lightBg: 'bg-cyan-50 dark:bg-cyan-950/30',
    },
    inputExtension: '.glb, .gltf, .obj, .fbx, .stl',
    outputExtension: '.glb',
    acceptedFileTypes: ['.glb', '.gltf', '.obj', '.fbx', '.stl'],
    maxFileSizeMB: 150,
    description:
      'Inspect GLB, glTF, OBJ, FBX, and STL models directly in your browser. Check triangle counts, wireframe topology, PBR materials, and bounding boxes with zero uploads.',
    metaDescription:
      'Free online 3D model viewer and inspector for GLB, glTF, OBJ, FBX, and STL. Check polygon count, wireframe, PBR materials, and dimensions privately in WebGL.',
    iconName: 'Eye',
    highlights: [
      'Opens GLB, glTF, OBJ, FBX & STL',
      'Live triangle, vertex & mesh stats HUD',
      'Wireframe, floor grid & studio backgrounds',
      'One-click export to GLB or USDZ',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Drop Any Supported 3D File',
        description:
          'Load a .glb, .gltf, .obj, .fbx, or .stl from disk. Include any companion files it references, or click Try Sample Model.',
      },
      {
        step: 2,
        title: 'Inspect Geometry & Polycount',
        description:
          'Check live triangle count, vertex count, mesh count, and bounding box dimensions right below the WebGL canvas.',
      },
      {
        step: 3,
        title: 'Verify Shading & Wireframe',
        description:
          'Switch between shaded and wireframe views, toggle the floor grid, enable turntable rotation, or test dark and studio lighting backgrounds.',
      },
      {
        step: 4,
        title: 'Optionally Optimize & Export',
        description:
          'Need a smaller web asset or iOS AR file? Choose a texture cap (512px–2048px) and export directly to .glb or .usdz.',
      },
    ],
    faqs: [
      {
        question: 'Which 3D file formats can I open in the Quick3DConvert Viewer?',
        answer:
          'You can open binary .glb, .gltf, Wavefront .obj, Autodesk .fbx (binary and ASCII), and .stl files up to 150 MB directly in your browser.',
      },
      {
        question: 'Can I check triangle count and bounding box dimensions?',
        answer:
          'Yes! As soon as your model loads, the stats bar displays exact triangle count, vertex count, mesh count, and X/Y/Z bounding box size.',
      },
      {
        question: 'Are my 3D models uploaded to a cloud server to render?',
        answer:
          'No. Everything renders locally in your browser via WebGL and Three.js, so unreleased product designs and client assets stay on your machine.',
      },
    ],
  },
};
