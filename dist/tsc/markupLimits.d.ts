export declare const MAX_RSS_MARKUP_BYTES: number;
export declare const MAX_HTML_MARKUP_BYTES: number;
export declare const MAX_MARKUP_TAG_DEPTH = 256;
export declare const RSS_MARKUP_BYTES_MESSAGE = "Google News RSS response exceeds the maximum allowed size";
export declare const RSS_MARKUP_DEPTH_MESSAGE = "Google News RSS response exceeds the maximum allowed nesting depth";
export declare const HTML_MARKUP_BYTES_MESSAGE = "Page HTML exceeds the maximum allowed size";
export declare const HTML_MARKUP_DEPTH_MESSAGE = "Page HTML exceeds the maximum allowed nesting depth";
export declare const markupWithinLimit: (markup: string, maxBytes: number) => boolean;
/** Linear scan of tag open/close tokens; tolerates void tags and unclosed markup. */
export declare const markupTagDepthExceeds: (markup: string, maxDepth: number) => boolean;
export declare const rssMarkupRejection: (markup: string) => string | null;
export declare const htmlMarkupRejection: (markup: string) => string | null;
