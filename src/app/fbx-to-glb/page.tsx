import React from 'react';
import type { Metadata } from 'next';
import { TOOL_CONFIGS } from '../../lib/toolConfigs';
import ToolRoutePage, { buildToolMetadata } from '../../components/ToolRoutePage';

const config = TOOL_CONFIGS['fbx-to-glb'];

export const metadata: Metadata = buildToolMetadata(
  config,
  'FBX to GLB Converter — Autodesk Filmbox to WebGL'
);

export default function FbxToGlbPage() {
  return <ToolRoutePage config={config} />;
}
