import React from 'react';
import type { Metadata } from 'next';
import { TOOL_CONFIGS } from '../../lib/toolConfigs';
import ToolRoutePage, { buildToolMetadata } from '../../components/ToolRoutePage';

const config = TOOL_CONFIGS['stl-to-glb'];

export const metadata: Metadata = buildToolMetadata(
  config,
  'STL to GLB Converter — CAD & 3D Printing to WebGL'
);

export default function StlToGlbPage() {
  return <ToolRoutePage config={config} />;
}
