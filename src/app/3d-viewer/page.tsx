import React from 'react';
import type { Metadata } from 'next';
import { TOOL_CONFIGS } from '../../lib/toolConfigs';
import ToolRoutePage, { buildToolMetadata } from '../../components/ToolRoutePage';

const config = TOOL_CONFIGS['3d-viewer'];

export const metadata: Metadata = buildToolMetadata(
  config,
  'Free Online 3D Model Viewer — Inspect GLB, OBJ, FBX & STL'
);

export default function Viewer3DPage() {
  return <ToolRoutePage config={config} />;
}
