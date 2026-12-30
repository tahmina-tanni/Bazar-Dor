const BASE = "http://internal.invalid";

/** Returns `value` only if it is a path on this site; anything else becomes "/". */
export function safeRedirect(value: string | string[] | null | undefined): string {
  // Browsers treat "\" as "/" and drop control characters, so both can disguise "//host".
  if (typeof value !== "string" || !value.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/";
  let url: URL;
  try { url = new URL(value, BASE); } catch { return "/"; }
  // The path is checked after normalisation because "/.//host" collapses to "//host".
  if (url.origin !== BASE || url.pathname.startsWith("//")) return "/";
  if (/^\/(signin|signup|api)(\/|$)/i.test(url.pathname)) return "/";
  return url.pathname + url.search + url.hash;
}
