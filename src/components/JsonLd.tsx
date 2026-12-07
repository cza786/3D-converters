import React from 'react';

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders a sanitized JSON-LD structured data script tag per Next.js App Router guidance.
 */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
