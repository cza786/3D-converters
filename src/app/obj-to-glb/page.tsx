import React from 'react';
import type { Metadata } from 'next';
import { TOOL_CONFIGS } from '../../lib/toolConfigs';
import ToolRoutePage, { buildToolMetadata } from '../../components/ToolRoutePage';

const config = TOOL_CONFIGS['obj-to-glb'];

export const metadata: Metadata = buildToolMetadata(
  config,
  'OBJ to GLB Converter — Free Online 3D Converter (No Upload)'
);

export default function ObjToGlbPage() {
  return <ToolRoutePage config={config} />;
}
