export const metaClickCookieName = "_fbc";
export const metaClickCookieMaxAge = 90 * 24 * 60 * 60;

export function readMetaClickId(value: string | null | undefined) {
  return value && /^[A-Za-z0-9_-]{1,500}$/.test(value) ? value : undefined;
}

export function readMetaClickCookie(value: string | undefined) {
  return value && value.length <= 600 && /^fb\.\d+\.\d{13}\.[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(value)
    ? value
    : undefined;
}

export function formatMetaClickCookie(clickId: string, observedAt: number, subdomainIndex = 1) {
  return `fb.${subdomainIndex}.${observedAt}.${clickId}`;
}
