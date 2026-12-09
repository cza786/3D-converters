export const SITE_NAME = 'Quick3DConvert';
export const SITE_TAGLINE = 'Client-Side 3D & AR File Converter';
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.quick3dconvert.com';
export const SITE_DOMAIN = SITE_URL.replace(/^https?:\/\//, '');
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@quick3dconvert.com';
export const GOOGLE_AD_PERSONALIZATION_HELP =
  'https://support.google.com/My-Ad-Center-Help/answer/12155656?hl=en';
export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
export const ADSENSE_SIDEBAR_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT || '';
export const ADSENSE_BANNER_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_BANNER_SLOT || '';
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
