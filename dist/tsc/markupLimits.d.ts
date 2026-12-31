export declare const MAX_RSS_MARKUP_BYTES: number;
export declare const MAX_HTML_MARKUP_BYTES: number;
export declare const RSS_MARKUP_BYTES_MESSAGE = "Google News RSS response exceeds the maximum allowed size";
export declare const HTML_MARKUP_BYTES_MESSAGE = "Page HTML exceeds the maximum allowed size";
export declare const markupWithinLimit: (markup: string, maxBytes: number) => boolean;
export declare const rssMarkupRejection: (markup: string) => string | null;
export declare const htmlMarkupRejection: (markup: string) => string | null;
