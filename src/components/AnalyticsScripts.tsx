import React from 'react';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import { GA_MEASUREMENT_ID } from '../lib/siteConfig';

/**
 * Renders Vercel Web Analytics for pageviews/referrers/custom events, plus
 * optional Google Analytics 4 when NEXT_PUBLIC_GA_MEASUREMENT_ID is configured.
 */
export default function AnalyticsScripts() {
  return (
    <>
      <Analytics />
      {GA_MEASUREMENT_ID && (
        <>
          <Script
            id="ga4-script"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });`}
          </Script>
        </>
      )}
    </>
  );
}
