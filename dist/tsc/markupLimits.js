// Cheerio 1.x still depends on domutils 3.x and parse5 7.x with open advisories.
// Reject oversized or excessively nested untrusted markup before cheerio.load.
export const MAX_RSS_MARKUP_BYTES = 2 * 1024 * 1024;
export const MAX_HTML_MARKUP_BYTES = 4 * 1024 * 1024;
export const MAX_MARKUP_TAG_DEPTH = 256;
export const RSS_MARKUP_BYTES_MESSAGE = 'Google News RSS response exceeds the maximum allowed size';
export const RSS_MARKUP_DEPTH_MESSAGE = 'Google News RSS response exceeds the maximum allowed nesting depth';
export const HTML_MARKUP_BYTES_MESSAGE = 'Page HTML exceeds the maximum allowed size';
export const HTML_MARKUP_DEPTH_MESSAGE = 'Page HTML exceeds the maximum allowed nesting depth';
export const markupWithinLimit = (markup, maxBytes) => Buffer.byteLength(markup, 'utf8') <= maxBytes;
const VOID_HTML_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
    'param', 'source', 'track', 'wbr',
]);
/** Linear scan of tag open/close tokens; tolerates void tags and unclosed markup. */
export const markupTagDepthExceeds = (markup, maxDepth) => {
    var _a;
    let depth = 0;
    let maxSeen = 0;
    for (let i = 0; i < markup.length; i++) {
        if (markup[i] !== '<')
            continue;
        if (markup.startsWith('<!--', i)) {
            const end = markup.indexOf('-->', i + 4);
            i = end === -1 ? markup.length - 1 : end + 2;
            continue;
        }
        if (markup[i + 1] === '/') {
            depth = Math.max(0, depth - 1);
            continue;
        }
        if (markup[i + 1] === '!' || markup[i + 1] === '?')
            continue;
        const gt = markup.indexOf('>', i);
        if (gt === -1)
            break;
        const tagText = markup.slice(i + 1, gt).trim();
        const selfClosing = /\/\s*$/.test(tagText);
        const nameMatch = /^[^\s/>]+/.exec(tagText);
        const name = (_a = nameMatch === null || nameMatch === void 0 ? void 0 : nameMatch[0].toLowerCase()) !== null && _a !== void 0 ? _a : '';
        if (selfClosing || VOID_HTML_TAGS.has(name))
            continue;
        depth += 1;
        if (depth > maxSeen)
            maxSeen = depth;
        if (maxSeen > maxDepth)
            return true;
    }
    return maxSeen > maxDepth;
};
export const rssMarkupRejection = (markup) => {
    if (!markupWithinLimit(markup, MAX_RSS_MARKUP_BYTES))
        return RSS_MARKUP_BYTES_MESSAGE;
    if (markupTagDepthExceeds(markup, MAX_MARKUP_TAG_DEPTH))
        return RSS_MARKUP_DEPTH_MESSAGE;
    return null;
};
export const htmlMarkupRejection = (markup) => {
    if (!markupWithinLimit(markup, MAX_HTML_MARKUP_BYTES))
        return HTML_MARKUP_BYTES_MESSAGE;
    if (markupTagDepthExceeds(markup, MAX_MARKUP_TAG_DEPTH))
        return HTML_MARKUP_DEPTH_MESSAGE;
    return null;
};
