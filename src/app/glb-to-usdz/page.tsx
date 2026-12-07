import React from 'react';
import type { Metadata } from 'next';
import { TOOL_CONFIGS } from '../../lib/toolConfigs';
import ToolRoutePage, { buildToolMetadata } from '../../components/ToolRoutePage';

const config = TOOL_CONFIGS['glb-to-usdz'];

export const metadata: Metadata = buildToolMetadata(
  config,
  'GLB to USDZ Converter — Apple AR Quick Look'
);

export default function GlbToUsdzPage() {
  return <ToolRoutePage config={config} />;
}
