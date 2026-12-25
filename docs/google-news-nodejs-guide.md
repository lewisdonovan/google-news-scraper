# How to Get Google News Data in Node.js (Without a Headless Browser)

If you have ever tried to pull Google News headlines into a Node.js app—for brand monitoring, market research, a newsletter, or an AI agent—you have probably run into the same three frustrations:

1. **There is no official Google News API.** Google deprecated it years ago.
2. **Scraping the web UI with Puppeteer or Playwright is fragile and heavy.** Google rotates obfuscated CSS classes regularly, cookie consent walls differ by region, and shipping Chromium to Vercel or AWS Lambda is painful.
3. **Paid news APIs charge per request**, which is overkill when you are prototyping or running a lightweight monitor.

There is a much simpler path: **Google News serves an RSS feed for almost every page on `news.google.com`.** Here is how it works, where the sharp edges are, and how to handle them cleanly in Node.js.

---

## 1. How Google News RSS feeds work

Take almost any Google News URL and insert `/rss` after the host:

| Page | RSS feed |
| --- | --- |
| Top stories (`https://news.google.com/`) | `https://news.google.com/rss` |
| Search (`https://news.google.com/search?q=OpenAI`) | `https://news.google.com/rss/search?q=OpenAI` |
| Topic (`https://news.google.com/topics/CAAq...`) | `https://news.google.com/rss/topics/CAAq...` |

A few practical details worth knowing:

- **Locale matters.** If you omit `hl` (language), `gl` (country), and `ceid` (`COUNTRY:lang`), Google picks an edition based on your server's IP. Always pass them explicitly—for example `hl=en-GB&gl=GB&ceid=GB:en` for the UK edition, or `hl=es&gl=ES&ceid=ES:es` for Spain.
- **Time filters live inside `q`.** Relative windows use `when:12h`, `when:7d`, `when:6m`, or `when:1y`. Exact date ranges use `after:2026-01-01 before:2026-01-31`. Avoid combining `when:` with `after:`/`before:` in the same query.
- **Feed cap.** Google News RSS feeds return at most 100 items per request, and they do not include article thumbnails or full body text.

Because it is plain XML over HTTPS, a search is a single HTTP request—no browser, no consent banner, and milliseconds of latency on serverless platforms.

---

## 2. The catch: Google's redirect URLs

Every `<link>` in a Google News RSS feed points to a redirect URL on `news.google.com/rss/articles/...`, not the publisher's actual URL.

- **Older article IDs** embed the publisher URL directly inside a base64-encoded protobuf payload.
- **Newer article IDs** are opaque tokens. Resolving them to the real publisher URL requires fetching the article's redirect page for its `data-n-a-sg` signature and `data-n-a-ts` timestamp, then posting them to Google's internal `batchexecute` endpoint.

That is the main reason a naive RSS parser is rarely enough on its own—you end up with `news.google.com` links instead of `reuters.com` or `bbc.co.uk`.

---

## 3. Doing it in one line with `google-news-scraper`

[`google-news-scraper`](https://github.com/lewisdonovan/google-news-scraper) wraps the RSS fetch, retry/backoff logic, XML parsing, and publisher URL decoding into a single async function with TypeScript types and both ESM and CommonJS support.

```bash
npm install google-news-scraper
```

### Keyword search, date ranges, and regional editions

```javascript
import googleNewsScraper from 'google-news-scraper';

// Keyword search over the past 24 hours
const articles = await googleNewsScraper({
  searchTerm: 'OpenAI',
  timeframe: '1d',
  limit: 10,
  throwOnError: true,
});

// Exact date range (YYYY-MM-DD)
const january = await googleNewsScraper({
  searchTerm: 'semiconductors',
  after: '2026-01-01',
  before: '2026-01-31',
});

// UK top stories (no searchTerm needed)
const ukHeadlines = await googleNewsScraper({
  queryVars: { hl: 'en-GB', gl: 'GB', ceid: 'GB:en' },
});
```

Each article comes back with a stable `id` (a SHA-256 prefix of the link for deduplication across runs), `position`, `title`, resolved publisher `link`, `source`, `domain`, `datetime`, and `retrievedAt`:

```json
{
  "title": "Example headline",
  "link": "https://www.reuters.com/technology/example-story",
  "source": "Reuters",
  "sourceUrl": "https://www.reuters.com",
  "domain": "reuters.com",
  "datetime": "2026-10-14T09:12:00.000Z",
  "time": "3 hours ago",
  "position": 1,
  "id": "3f9a1c2b7d4e6f80",
  "provider": "scraper",
  "query": "OpenAI",
  "retrievedAt": "2026-10-14T12:12:00.000Z"
}
```

If you do not need resolved publisher URLs (for example, you only care about headline counts or source distribution), pass `prettyURLs: false` to skip URL decoding and keep the entire call to a single HTTP request.

---

## 4. Production realities: rate limits, errors, and fallbacks

Scraping is never magic, and it is worth being upfront about the trade-offs:

- **Cloud and datacenter IPs get rate-limited faster** than residential IPs, especially if you resolve many `prettyURLs` in parallel.
- **Distinguish empty searches from failures.** Pass `throwOnError: true` along with `timeout` and `retries` so HTTP `429`/`503` responses or HTML block pages throw a clear error instead of looking like zero results.
- **Add a paid fallback only when you need it.** If you run high-volume jobs on AWS/GCP/Vercel, `google-news-scraper` supports a `third_party` option (`serpapi` or `hasdata`) with `primary: false`—it scrapes for free first and only spends API credits when Google blocks or errors out, returning the exact same JSON shape.
- **Monitor live endpoints.** Google can change feed behaviour at any time. Running a small daily smoke test in CI against live Google News catches breakages before users do.

---

## 5. Giving AI agents live Google News via MCP

If you are building with Claude Desktop, Claude Code, Cursor, or VS Code, you do not even need to write wrapper code. The repo ships a companion Model Context Protocol server, [`google-news-scraper-mcp`](https://github.com/lewisdonovan/google-news-scraper/tree/master/mcp), exposing `search_news`, `top_stories`, and `get_article_text`:

```bash
# Claude Code
claude mcp add google-news -- npx -y google-news-scraper-mcp

# VS Code
code --add-mcp '{"name":"google-news","command":"npx","args":["-y","google-news-scraper-mcp"]}'
```

---

## Summary

- Use Google News RSS feeds instead of driving a headless browser—it is faster, cheaper, and serverless-friendly.
- Always pass explicit `hl`/`gl`/`ceid` locale params and `throwOnError: true` in production code.
- Start free with `google-news-scraper`, and only add a third-party fallback if your server IP hits rate limits.

Source code and full docs: [github.com/lewisdonovan/google-news-scraper](https://github.com/lewisdonovan/google-news-scraper).
