const RSS_ROOT = 'https://news.google.com/rss';
// Google News serves every page as an RSS feed under /rss, e.g.
// /topics/ABC -> /rss/topics/ABC and /search?q=x -> /rss/search?q=x
const toFeedUrl = (baseUrl) => {
    const url = new URL(baseUrl);
    if (url.hostname === 'news.google.com' && !url.pathname.startsWith('/rss')) {
        url.pathname = `/rss${url.pathname === '/' ? '' : url.pathname}`;
    }
    return url;
};
const DATE_OPERATOR = /\b(?:after|before|when):/i;
export const buildSearchQuery = (config) => {
    var _a;
    const term = (_a = config.searchTerm) !== null && _a !== void 0 ? _a : '';
    const parts = [term];
    if (config.after)
        parts.push(`after:${config.after}`);
    if (config.before)
        parts.push(`before:${config.before}`);
    if (!config.after && !config.before && config.timeframe && !DATE_OPERATOR.test(term)) {
        parts.push(`when:${config.timeframe}`);
    }
    return parts.join(' ');
};
const buildFeedUrl = (config) => {
    var _a, _b;
    let url;
    if (config.searchTerm) {
        url = new URL(`${RSS_ROOT}/search`);
        url.searchParams.set('q', buildSearchQuery(config));
    }
    else {
        url = config.baseUrl ? toFeedUrl(config.baseUrl) : new URL(RSS_ROOT);
    }
    for (const [key, value] of Object.entries((_a = config.queryVars) !== null && _a !== void 0 ? _a : {})) {
        url.searchParams.set(key, value);
    }
    // Without a locale Google picks one from the caller's IP, which makes results unpredictable
    if (!url.searchParams.has('hl'))
        url.searchParams.set('hl', 'en-US');
    if (!url.searchParams.has('gl'))
        url.searchParams.set('gl', 'US');
    if (!url.searchParams.has('ceid')) {
        const gl = url.searchParams.get('gl');
        const lang = ((_b = url.searchParams.get('hl')) !== null && _b !== void 0 ? _b : 'en').split('-')[0];
        url.searchParams.set('ceid', `${gl}:${lang}`);
    }
    return url.toString();
};
export default buildFeedUrl;
