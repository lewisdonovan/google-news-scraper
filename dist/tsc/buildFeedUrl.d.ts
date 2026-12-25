import { GNSConfig } from "./types";
export declare const buildSearchQuery: (config: Pick<GNSConfig, "searchTerm" | "timeframe" | "after" | "before">) => string;
declare const buildFeedUrl: (config: GNSConfig) => string;
export default buildFeedUrl;
