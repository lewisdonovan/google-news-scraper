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
export type Provider = 'scraper' | ThirdPartySource;
export type ThirdPartyConfig = {
    source: ThirdPartySource;
    apikey: string;
    primary?: boolean;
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
    position?: number;
    id?: string;
    domain?: string;
    authors?: string[];
    query?: string;
    retrievedAt?: string;
    contentStatus?: ContentStatus;
    wordCount?: number;
    language?: string;
    excerpt?: string;
    canonicalUrl?: string;
    publishedAt?: string;
    modifiedAt?: string;
    keywords?: string[];
    section?: string;
    rawResult?: Record<string, unknown>;
};
export type Articles = Article[];
export interface GetArticleContentProps {
    articles: Articles;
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
