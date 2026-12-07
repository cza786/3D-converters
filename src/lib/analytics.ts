import { track } from '@vercel/analytics';

type EventProperties = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'js',
      targetOrName: string | Date,
      params?: EventProperties
    ) => void;
  }
}

/**
 * Tracks custom conversion & viewer funnel events across Vercel Web Analytics
 * and optional Google Analytics 4 (when NEXT_PUBLIC_GA_MEASUREMENT_ID is set).
 */
export function trackEvent(name: string, properties?: EventProperties): void {
  try {
    track(name, properties);
  } catch {
    // Ignore analytics errors in unsupported/offline environments
  }

  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, properties);
    }
  } catch {
    // Ignore gtag errors
  }
}
