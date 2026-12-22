import { ImageResponse } from 'next/og';
import { SITE_NAME } from '../lib/siteConfig';

export const alt = `${SITE_NAME} — Free Client-Side 3D & AR File Converter`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0f766e 100%)',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#10b981',
              color: '#0f172a',
              fontSize: '28px',
              fontWeight: 800,
            }}
          >
            3D
          </div>
          <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            {SITE_NAME}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
            }}
          >
            Free Client-Side 3D &amp; AR File Converter
          </div>
          <div style={{ fontSize: '28px', color: '#cbd5e1', lineHeight: 1.4 }}>
            Convert OBJ, FBX, STL &amp; GLB to GLB or Apple USDZ directly in your browser. 100% private — zero server uploads.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '22px', fontWeight: 700 }}>
          {['OBJ → GLB', 'GLB → USDZ', 'FBX → GLB', 'STL → GLB', '3D Viewer'].map((label) => (
            <div
              key={label}
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#f1f5f9',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
