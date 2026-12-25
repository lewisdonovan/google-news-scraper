# 📰 Google News Scraper

[![npm version](https://img.shields.io/npm/v/google-news-scraper.svg)](https://www.npmjs.com/package/google-news-scraper)
[![npm downloads](https://img.shields.io/npm/dm/google-news-scraper.svg)](https://www.npmjs.com/package/google-news-scraper)
[![Live smoke test](https://github.com/lewisdonovan/google-news-scraper/actions/workflows/smoke.yml/badge.svg)](https://github.com/lewisdonovan/google-news-scraper/actions/workflows/smoke.yml)
[![Node.js](https://img.shields.io/node/v/google-news-scraper.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-included-3178c6.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/npm/l/google-news-scraper.svg)](LICENSE.txt)

A free Node.js **Google News API & scraper** — get [Google News](https://news.google.com) search results, topics and top stories as structured JSON in one line of JavaScript or TypeScript. No API key, no headless browser.

```javascript
import googleNewsScraper from 'google-news-scraper';

const articles = await googleNewsScraper({ searchTerm: "OpenAI", timeframe: "1d" });
// [{ title: "...", link: "https://www.reuters.com/...", source: "Reuters", datetime: "2026-10-14T09:12:00.000Z", time: "3 hours ago", ... }]
```

* ⚡ **No headless browser.** Results come straight from Google News feeds, so a search is a single HTTP request and runs happily on serverless platforms such as Vercel and AWS Lambda.
* 🔗 **Real publisher URLs.** Google's redirect links are resolved to the original article on the publisher's site.
* 🌍 **Any language or region.** Pass Google's `hl`/`gl`/`ceid` parameters to search local editions.
* 🧠 **Optional full text.** Turn on `getArticleContent` to pull each article's body text, ready for summarisation or LLM pipelines.
* 🟦 **TypeScript types included**, and works with both ESM `import` and CommonJS `require`.
* ✅ **Checked daily** against the live site, so breakages are caught before you notice them.

Good for news monitoring, brand and competitor tracking, market research, trading signals, newsletters and feeding fresh context to AI agents.

🤖 **Using an AI agent?** There's an [MCP server](mcp/) too, so Claude, Cursor and other MCP clients can search Google News directly: `npx -y google-news-scraper-mcp`.

[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://donate.stripe.com/6oE7ue8n57wk4PS7ss)

---

## Sponsors 💛

<p align="">
  <a href="https://serpapi.com/use-cases/news-monitoring?utm_source=lewisdonovan" target="_blank" rel="noopener nofollow">
    <img height="100" alt="SerpAPI logo" src="https://lewisdonovan.dev/images/projects/serpapi.png" style="margin:0;" />
  </a>
</p>

[SerpApi - The News Monitoring API](https://serpapi.com/use-cases/news-monitoring?utm_source=lewisdonovan). We help you access real-time search engine data via a simple API, which includes news from Google, Bing, and DuckDuckGo. 

**Want your product in front of developers building with news data?** Sponsorship puts your logo here and on the npm page. Sponsor via [GitHub Sponsors](https://github.com/sponsors/lewisdonovan), or [get in touch](https://github.com/lewisdonovan) to talk about placements.

---

* [Installation](#installation-)
* [Usage](#usage-%EF%B8%8F)
* [Output](#output-)
* [Config](#config-%EF%B8%8F)
* [TypeScript](#typescript-)
* [CommonJS](#common-js-)
* [Comparison with alternatives](#comparison-with-alternatives-)
* [FAQ](#faq-)
* [Performance](#performance-)
* [Upgrading from v2](#upgrading-from-v2-)
* [Upkeep](#upkeep-)
* [Bugs](#bugs-)
* [Contribute](#contribute-)
* [MCP server](#mcp-server-)
* [Python version](#python-version-)

## Installation 🔌
Requires **Node.js 20.19+**, **22.13+**, or **24+**.

```bash
# Install via npm
npm install google-news-scraper
```

```bash
# Install via Yarn
yarn add google-news-scraper
```

## Usage 🕹️
Import the package and pass a config object (all fields are optional):

```javascript
import googleNewsScraper from 'google-news-scraper';

// 1. Keyword search with a relative timeframe
const articles = await googleNewsScraper({
  searchTerm: "The Oscars",
  timeframe: "7d",
  limit: 10,
});

// 2. Date range search (YYYY-MM-DD)
const marchNews = await googleNewsScraper({
  searchTerm: "OpenAI",
  after: "2026-03-01",
  before: "2026-03-31",
});

// 3. Top stories in a specific country and language
const ukTopStories = await googleNewsScraper({
  queryVars: { hl: "en-GB", gl: "GB", ceid: "GB:en" },
});

// 4. Localised search (Spanish news in Spain)
const madridNews = await googleNewsScraper({
  searchTerm: "Últimas noticias en Madrid",
  queryVars: { hl: "es", gl: "ES", ceid: "ES:es" },
});

// 5. A Google News topic page
const tech = await googleNewsScraper({
  baseUrl: "https://news.google.com/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FtVnVHZ0pWVXlnQVAB",
});

// 6. Strict error handling (throw instead of returning an empty array on network/HTTP errors)
const strict = await googleNewsScraper({
  searchTerm: "semiconductors",
  timeout: 15000,
  retries: 3,
  throwOnError: true,
});
```

See [`examples/basic.mjs`](examples/basic.mjs) for a runnable script, or [this repo](https://github.com/lewisdonovan/gns-example) for a minimal project. Full documentation on the [config object](#config-%EF%B8%8F) is below.

## Output 📲
The output is an array of JSON objects, with each article following the structure below:

```json
[
    {
        "title":  "Article title",
        "link":  "http://url-to-website.com/path/to/article",
        "image": "",
        "source":  "Name of publication",
        "sourceUrl": "https://url-to-website.com",
        "datetime": "2024-05-13T08:02:22.000Z",
        "time":  "2 hours ago",
        "articleType": "regular",
        "provider": "scraper",
        "position": 1,
        "id": "3f9a1c2b7d4e6f80",
        "domain": "url-to-website.com",
        "authors": [],
        "query": "The Oscars",
        "retrievedAt": "2024-05-13T10:02:22.000Z"
    }
]
```

`provider` says where the article came from: `"scraper"`, or the source name (`"serpapi"` or `"hasdata"`) when it was fetched through [third_party](#third_party).

`position` is the article's rank in the results, starting at 1.

`id` is a short hash of the link, so the same article gets the same id on every run. Use it to deduplicate results collected over time. With `prettyURLs: false` it's a hash of the Google link instead of the publisher's.

`domain` is the publisher's hostname without `www.`, handy for grouping or filtering by outlet.

`authors` lists the article's authors when they're known. Google News feeds don't name authors, so they're usually only filled in with [getArticleContent](#getarticlecontent).

`query` is the search term, or the page URL for topics and top stories. `retrievedAt` is when the results were fetched. Both are the same for every article in a run, and help keep track of where data came from once you've merged many runs.

`image` is empty unless [getArticleContent](#getarticlecontent) is on, because Google News feeds don't include thumbnails.

## Config ⚙️
The config object passed to the function above has the following properties:

#### searchTerm
This is the search query you'd like to find articles for, simply pass the search string like so: `searchTerm: "The Oscars"`. 

The search term is no longer a required field, as [hahagu](https://github.com/hahagu/) added support for topic pages in [#44](https://github.com/lewisdonovan/google-news-scraper/pull/44). If `searchTerm` and `baseUrl` are both supplied, `searchTerm` wins. If neither is supplied, you get the [Google News](https://news.google.com/) top stories.

### baseUrl
The `baseUrl` property enables you to specify an alternate base URL for your search. This is useful when you want to scrape, for example, a specific [Google news topic](https://news.google.com/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FtVnVHZ0pWVXlnQVAB). 

The scraper reads the RSS version of whatever page you pass, so `https://news.google.com/topics/ABC` is fetched as `https://news.google.com/rss/topics/ABC`. If neither `searchTerm` nor `baseUrl` is supplied, you get the top stories.

#### prettyURLs
The URLs that Google News supplies for each article are "ugly" links (eg: `"https://news.google.com/articles/CAIiEPgfWP_e7PfrSwLwvWeb5msqFwgEKg8IACoHCAowjuuKAzCWrzwwt4QY?hl=en-GB&gl=GB&ceid=GB%3Aen"`), buy default the scraper will retrieve the actual "pretty" URL (eg: `"https://www.nytimes.com/2020/01/22/movies/expanded-best-picture-oscar.html"`). This takes two small requests to Google per article, run five at a time. To prevent this default behaviour and retrieve the "ugly" links instead, pass `prettyURLs: false` to the config object.

Credit to [anthonyfranc](https://github.com/lewisdonovan/google-news-scraper/issues/42) for the base64 decode fix 🙏

Defaults to `true`.

#### timeframe
The results can be filtered to articles published within a given timeframe prior to the request.
The format of the timeframe is a string comprised of a number, followed by a letter prepresenting the time operator. For example `1y` would signify 1 year. Full list of operators below:
* h = hours (eg: `12h`)
* d = days (eg: `7d`)
* m = months (eg: `6m`)
* y = years (eg: `1y`)

Defaults to `7d`. Ignored if `after`, `before`, or an inline date operator (`after:`, `before:`, `when:`) is present in `searchTerm`.

#### after / before
Filter search results to a specific date range using `YYYY-MM-DD` strings (e.g. `after: "2026-01-01", before: "2026-01-31"`). When either is set, `timeframe` is not appended to the query.

Defaults to `undefined`.

#### timeout
Per-request HTTP timeout in milliseconds for feed and third-party API requests.

Defaults to `30000`.

#### retries
Number of total attempts for transient HTTP errors (`429`, `500`, `502`, `503`, `504`) and network failures, with exponential backoff and `Retry-After` support.

Defaults to `3`.

#### throwOnError
By default, if Google News (and any configured `third_party` fallback) fails to respond, the scraper logs the error and returns an empty array `[]` for backwards compatibility. Set `throwOnError: true` to reject the promise with a clear `Error` instead (including when Google returns an HTML rate-limit or block page instead of RSS).

Defaults to `false`.

#### getArticleContent
By default, the scraper does not return the article content, as this would require [Puppeteer](https://pptr.dev/) to navigate to each individual article in the results (increasing execution time significantly). If you would like to enable this behaviour, and receive the content of each article, simply pass `getArticleContent: true,` in the config. This adds the article's text and favicon, plus metadata read from the page itself:

```json
[
    {
        "title":  "Article title",
        "link":  "https://url-to-website.com/path/to/article",
        "image": "https://url-to-website.com/path/to/image.jpg",
        "source":  "Name of publication",
        "content": "The full text content of the article...",
        "favicon": "https://url-to-website.com/path/to/favicon.png",
        "contentStatus": "ok",
        "wordCount": 812,
        "authors": ["Jane Doe"],
        "language": "en-GB",
        "excerpt": "A one or two sentence summary from the publisher.",
        "canonicalUrl": "https://url-to-website.com/path/to/article",
        "publishedAt": "2024-05-13T08:02:22.000Z",
        "modifiedAt": "2024-05-13T09:15:00.000Z",
        "keywords": ["Oscars", "Film"],
        "section": "Entertainment"
    }
]
```

| Field | Description |
| --- | --- |
| `contentStatus` | Why `content` is or isn't there: `ok`, `blocked` (a bot check or captcha), `too_short` (under 100 words, usually a paywall or a non-article page), `unparseable` or `error` (the page failed to load). |
| `wordCount` | Number of words in `content`. |
| `authors` | From the page's structured data, author meta tags or byline. Authors the provider already supplied are kept. |
| `language` | The page's declared language, such as `en` or `en-GB`. |
| `excerpt` | The publisher's own summary, from the page's description. |
| `canonicalUrl` | The publisher's preferred URL for the article, useful for deduplicating syndicated copies. |
| `publishedAt`, `modifiedAt` | Publish and last-updated times as ISO strings, as declared by the publisher. These are usually more precise than `datetime`, and `modifiedAt` tells you if a story changed after it went out. |
| `keywords`, `section` | Topic tags and the section the publisher filed the article under. |
| `image` | The article's lead image, when the result didn't already have one. |

Any of these can be empty when a page doesn't publish them.

This is the only feature that needs a headless browser. Puppeteer is an optional dependency since v3, so install it yourself to use this feature:
```bash
npm install puppeteer
```

***PLEASE NOTE:*** Due to the large amount of variable factors to take into account, this feature fails on many websites. All errors are handled gracefully and will return an empty string as the content, with `contentStatus` saying why. Please ensure you handle such outcomes in your application.

Defaults to `false`

#### logLevel
You can customise the log level to any of the following:

- `none`: No logs will be output at all.
- `error`: Only errors will be outputted to the log.
- `warn`: Errors and warnings will be output to the log. 
- `info`: Info, errors and warnings will be output to the log. 
- `verbose`: All of the above and potentially more. Currently there are no specifically verbose logs, but in future I may move some of the info logs to verbose and/or add some debugging info there.

Defaults to `error`.

#### queryVars
An object of additional query params to add to the Google News URL string, formatted as key value pairs. This can be useful if you want to search for articles in a specific language, for example:
```javascript
const articles = await googleNewsScraper({
    searchTerm: "Últimas noticias en Madrid",
    queryVars: {
        gl:"ES",
        ceid:"ES:es"
    },
});
```

Defaults to `null`

#### puppeteerArgs
Only used with `getArticleContent`. An array of Chromium flags to pass to the browser instance. By default, this will be an empty array. A full list of available flags can be found [here](https://peter.sh/experiments/chromium-command-line-switches/). NB: if you are launching this in a Heroku app, you will need to pass the `--no-sandbox` and `--disable-setuid-sandbox` flags, as explained in [this SO answer](https://stackoverflow.com/a/52228855/7546845).

Defaults to `[]`

#### puppeteerHeadlessMode
Only used with `getArticleContent`. Whether or not Puppeteer should run in [headless mode](https://www.browserstack.com/guide/puppeteer-headless). Running in headless mode increases performance by approximately 30% (credit to [ole-ve](https://github.com/lewisdonovan/google-news-scraper/pull/45) for finding this). If you're not sure about this setting, leave it as it is.

Defaults to `true`

#### limit
The total number of articles that you would like to be returned. Google News feeds return at most 100 articles.

Defaults to `99` 

#### third_party
Optionally fetch results from a third-party news API instead of, or as a backup to, the scraper. This is handy when Google rate-limits your server's IP, which is common on cloud and datacenter hosts. Two sources are supported, each needing an API key from that provider:

* `"serpapi"`: [SerpApi's Google News API](https://serpapi.com/google-news-api)
* `"hasdata"`: [HasData's Google News API](https://hasdata.com/apis/google-news-api?utm_source=google-news-scraper&utm_medium=referral&utm_campaign=lewisdonovan). New HasData accounts get 50% off the first year of the Startup plan, billed annually, with the code `HDGNEWS50`.

```javascript
const articles = await googleNewsScraper({
    searchTerm: "The Oscars",
    third_party: {
        source: "serpapi",
        apikey: process.env.SERPAPI_API_KEY,
        primary: false,           // only use it when the scraper fails
        config: { so: 1 },        // optional, passed straight to the third-party API
    },
});
```

* `source`: which provider to use, `"serpapi"` or `"hasdata"`.
* `apikey`: your key for that provider. Without one, `third_party` is ignored and only the scraper runs.
* `primary`: when `true`, the provider is called first and the scraper is only used if the provider fails. When `false`, the scraper runs first and the provider is only called if Google can't be reached or responds with an error. An empty set of results is not a failure, so it won't trigger the other one. Defaults to `true`.
* `config`: any parameters from the provider's docs, sent as-is. `searchTerm`, `timeframe`, `baseUrl` (topic, section, publication and story pages) and the `hl`/`gl` query vars are translated for you, and anything in `config` wins over them.

Results from a provider come back in the usual [output](#output-) shape, with `limit` and `getArticleContent` applied as normal. Because provider links already point at the publisher, `prettyURLs` isn't needed. Their `provider` is the source name, so you can tell when a fallback kicked in. Each article also gets a `rawResult` object holding the provider's original, unedited result, in case it has something the usual shape doesn't. SerpApi and HasData results usually include a thumbnail in `image` and the publisher's icon in `favicon` too. HasData only accepts two-letter languages plus a few regional ones such as `zh-TW` and `pt-BR`, so an `hl` like `en-GB` is sent to it as `en`.

Defaults to `undefined`

## TypeScript 💙
Google News Scraper includes full [TypeScript](https://typescriptlang.org/) definitions. 

Your IDE should pick the types up automatically, but if not you can find them in the `dist/tsc/` folder.

## Common JS 👴🏻
Google News Scraper is built to work as an [ESM module](https://nodejs.org/api/esm.html) out of the box, but also works as a [Common JS module](https://nodejs.org/api/modules.html) too, just use `require` instead of `import`:
```javascript
const googleNewsScraper = require('google-news-scraper');

const articles = await googleNewsScraper({ searchTerm: "The Oscars" });

```

## Comparison with alternatives 📊

| Solution | Cost | API Key | Headless Browser | Serverless Ready | Real Publisher URLs | Full Article Text |
| --- | --- | --- | --- | --- | --- | --- |
| **google-news-scraper** | Free (MIT) | No | Optional (`getArticleContent` only) | Yes | Yes | Optional |
| **NewsAPI.org** | Free dev tier (24h delay); paid for production | Yes | No | Yes | Yes | Truncated |
| **GNews API** | Free tier (100 req/day); paid for higher limits | Yes | No | Yes | Yes | Paid tier |
| **SerpApi / HasData** | Paid (free trial credits) | Yes | No | Yes | Yes | No |
| **Raw Puppeteer / Playwright** | Free (high compute cost) | No | Yes (heavy) | Difficult | Yes | Yes |

Need higher reliability on cloud/datacenter IPs where Google rate-limits? You can use `google-news-scraper`'s built-in [`third_party`](#third_party) option to fall back to SerpApi or HasData automatically while keeping the same JSON output shape.

## FAQ ❓

**Is there an official Google News API?**
No — Google deprecated the official Google News API years ago. `google-news-scraper` reads Google News RSS feeds directly and resolves Google's redirect URLs to the original publisher links, giving you a clean JSON API in Node.js.

**Is this a free News API alternative?**
Yes. There are no API keys, accounts or per-request fees for the built-in scraper. For high-volume production workloads on cloud IPs, you can optionally configure a [SerpApi or HasData fallback](#third_party).

**Does it work on Vercel, AWS Lambda or Cloudflare Workers (Node compat)?**
Yes. By default, `google-news-scraper` makes plain HTTP requests with zero headless browser dependency, so it installs quickly and runs comfortably inside serverless functions.

**Why did I get an empty array?**
Either Google News had no matching articles for your query, or Google temporarily rate-limited your IP. Pass `throwOnError: true` (and/or `logLevel: 'warn'`) to distinguish real empty searches from HTTP/network errors or block pages.

**How do I search a specific date range?**
Pass `after` and `before` as `YYYY-MM-DD` strings (for example `{ searchTerm: "AI", after: "2026-01-01", before: "2026-01-31" }`), or use `timeframe` for relative windows like `"12h"`, `"7d"`, `"6m"`, or `"1y"`.

## Performance 📈
Since v3 the scraper reads Google News feeds directly instead of driving a browser, so a search without `prettyURLs` is a single HTTP request. Resolving publisher URLs adds a couple of small requests per article. It's light enough to run on serverless platforms such as Vercel and AWS Lambda.

## Upgrading from v2 ⬆️
v3 swaps the headless browser for Google News RSS feeds, after Google's markup changes broke the v2 scraper.

* Puppeteer is no longer installed automatically. You only need it for `getArticleContent`, so run `npm install puppeteer` if you use that.
* `image` is always an empty string, and `articleType` is always `"regular"`.
* `time` is now a relative time such as `"2 hours ago"`, and articles have a new `sourceUrl` field.
* Node 20.19 or later is required (22.13 or later on Node 22).

## Upkeep 🧹
A [live smoke test](.github/workflows/smoke.yml) runs against Google News every day, so breakages are spotted quickly. Feel free to submit an issue if the tool stops working.

## Bugs 🐞
Please report bugs via the [issue tracker](https://github.com/lewisdonovan/google-news-scraper/issues).

## Contribute 🤝
Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, running tests and opening a pull request.

## MCP server 🤖
The [`mcp/`](mcp/) folder holds `google-news-scraper-mcp`, a Model Context Protocol server built on this package. Add it to Claude, Cursor, VS Code or any other MCP client and your agent gets three tools: `search_news`, `top_stories` and `get_article_text`.

* **Claude Desktop:** download [google-news.mcpb](https://github.com/lewisdonovan/google-news-scraper/releases/download/mcp-v0.3.0/google-news.mcpb) and double-click it.
* **Claude Code:** `claude mcp add google-news -- npx -y google-news-scraper-mcp` (or `/plugin install google-news --marketplace lewisdonovan/google-news-scraper`).
* **VS Code:** `code --add-mcp '{"name":"google-news","command":"npx","args":["-y","google-news-scraper-mcp"]}'`
* **Cursor:** add `{"mcpServers":{"google-news":{"command":"npx","args":["-y","google-news-scraper-mcp"]}}}` to `.cursor/mcp.json`.
* **Any other MCP client:** `npx -y google-news-scraper-mcp` — full setup instructions in [`mcp/README.md`](mcp/README.md).

## Python version 🐍
If you're looking for a Python version, there's one [here](https://github.com/morganbarber/python-news-scraper/). Please note, the Python version is a fork and is maintained separately. If you have any issues with the Python version, please open an issue on that repo instead here.

## License 📄
[MIT](LICENSE.txt)
