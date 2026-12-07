/** Only same-site relative paths are allowed as post-login destinations (prevents open redirects like //evil.com). */
export function safeNext(next: string | null | undefined, fallback = "/portal") {
  // backslashes and control characters too: browsers read "/\host" and "/<tab>/host" as another site
  if (!next || !next.startsWith("/") || next.startsWith("//") || /[\\\u0000-\u001f]/.test(next)) return fallback;
  return next;
}
