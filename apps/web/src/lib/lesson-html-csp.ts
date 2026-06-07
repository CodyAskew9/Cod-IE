/** CSP for exported Trinket lesson HTML served from /api/lessons/html */
export const LESSON_HTML_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
  "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:",
  "img-src 'self' https: data:",
  "frame-src 'self'",
  "connect-src 'self' https://cdnjs.cloudflare.com",
].join("; ");
