export const SITE_NAME = '3DShift';
export const SITE_TAGLINE = 'Client-Side 3D & AR File Converter';
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.quick3dconvert.com';
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@3dshift.app';
export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
export const ADSENSE_SIDEBAR_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT || '';
export const ADSENSE_BANNER_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_BANNER_SLOT || '';
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
