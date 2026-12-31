// Cheerio 1.x pins domutils 3.x and parse5 7.x with known advisories; cap untrusted
// markup size until upstream ranges allow patched releases.
export const MAX_RSS_MARKUP_BYTES = 2 * 1024 * 1024;
export const MAX_HTML_MARKUP_BYTES = 4 * 1024 * 1024;

export const markupWithinLimit = (markup: string, maxBytes: number): boolean =>
  Buffer.byteLength(markup, 'utf8') <= maxBytes;