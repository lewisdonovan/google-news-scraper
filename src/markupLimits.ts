// Cheerio 1.x still depends on domutils 3.x, parse5 7.x and css-what 6.x with open
// advisories. Byte caps bound parsing cost only; they do not clear those advisories
// (fixed versions need cheerio to accept wider dependency ranges).
export const MAX_RSS_MARKUP_BYTES = 2 * 1024 * 1024;
export const MAX_HTML_MARKUP_BYTES = 16 * 1024 * 1024;

export const RSS_MARKUP_BYTES_MESSAGE =
  'Google News RSS response exceeds the maximum allowed size';
export const HTML_MARKUP_BYTES_MESSAGE = 'Page HTML exceeds the maximum allowed size';

export const markupWithinLimit = (markup: string, maxBytes: number): boolean =>
  Buffer.byteLength(markup, 'utf8') <= maxBytes;

export const rssMarkupRejection = (markup: string): string | null =>
  markupWithinLimit(markup, MAX_RSS_MARKUP_BYTES) ? null : RSS_MARKUP_BYTES_MESSAGE;

export const htmlMarkupRejection = (markup: string): string | null =>
  markupWithinLimit(markup, MAX_HTML_MARKUP_BYTES) ? null : HTML_MARKUP_BYTES_MESSAGE;