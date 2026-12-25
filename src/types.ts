import type { Browser } from 'puppeteer';
import winston from "winston";

export type Timeframe = `${number}${'h' | 'd' | 'm' | 'y'}`;
export type LogLevel = 'none' | 'error' | 'warn' | 'info' | 'verbose';
export type QueryVars = Record<string, string>;

export type SearchParams = {
  searchTerm?: string;
  baseUrl?: string;
};

export type ThirdPartySource = 'serpapi' | 'hasdata';

// Where an article came from: the built-in scraper or a third-party source
export type Provider = 'scraper' | ThirdPartySource;

export type ThirdPartyConfig = {
  source: ThirdPartySource;
  apikey: string;
  // true: call the provider first and fall back to the scraper if it fails.
  // false: scrape first and only call the provider if the scraper fails.
  primary?: boolean;
  // Passed straight to the provider's API, and wins over anything derived from the top-level config
  config?: Record<string, unknown>;
};

export type GNSUserConfig = SearchParams & {
  prettyURLs?: boolean;
  timeframe?: Timeframe;
  after?: string;
  before?: string;
  getArticleContent?: boolean;
  puppeteerArgs?: string[];
  puppeteerHeadlessMode?: boolean;
  logLevel?: LogLevel;
  queryVars?: QueryVars;
  filterWords?: string[];
  limit?: number;
  timeout?: number;
  retries?: number;
  throwOnError?: boolean;
  third_party?: ThirdPartyConfig;
};

export type GNSConfig = SearchParams & {
  prettyURLs: boolean;
  timeframe: Timeframe;
  after?: string;
  before?: string;
  getArticleContent: boolean;
  puppeteerArgs: string[];
  puppeteerHeadlessMode: boolean;
  logLevel: LogLevel;
  queryVars: QueryVars;
  filterWords?: string[];
  limit: number;
  timeout: number;
  retries: number;
  throwOnError: boolean;
  third_party?: ThirdPartyConfig;
};

// Why an article's content is or isn't there, when getArticleContent is on
export type ContentStatus = 'ok' | 'blocked' | 'too_short' | 'unparseable' | 'error';

export type Article = {
  title: string;
  link: string;
  image: string;
  source: string;
  datetime: string;
  time: string;
  articleType: string;
  content?: string;
  favicon?: string;
  sourceUrl?: string;
  provider?: Provider;
  // 1-based rank in the results
  position?: number;
  // Stable hash of the link, for deduplicating across runs
  id?: string;
  // Publisher hostname, without "www."
  domain?: string;
  authors?: string[];
  // The search term, or the page url for topics and top stories
  query?: string;
  // When the results were fetched, as an ISO timestamp
  retrievedAt?: string;
  // The fields below are only set when getArticleContent is on
  contentStatus?: ContentStatus;
  wordCount?: number;
  language?: string;
  excerpt?: string;
  canonicalUrl?: string;
  publishedAt?: string;
  modifiedAt?: string;
  keywords?: string[];
  section?: string;
  // Only set on articles from a third-party provider: the provider's result, unedited
  rawResult?: Record<string, unknown>;
};

export type Articles = Article[];

export interface GetArticleContentProps {
  articles: Articles
  browser: Browser;
  filterWords: string[];
  logger: winston.Logger;
}

export interface ExtractArticleContentAndFaviconProps {
  article: Article;
  browser: Browser;
  filterWords: string[];
  logger: winston.Logger;
}

