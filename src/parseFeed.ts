import * as cheerio from 'cheerio';
import { Articles } from "./types"
import { markupWithinLimit, MAX_RSS_MARKUP_BYTES } from './markupLimits';

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000], ['month', 2592000], ['week', 604800],
  ['day', 86400], ['hour', 3600], ['minute', 60],
];

export const timeAgo = (date: Date, now: Date = new Date()): string => {
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(-Math.floor(seconds / size), unit);
  }
  return rtf.format(-seconds, 'second');
}

const parseFeed = (xml: string, now: Date = new Date()): Articles => {
  if (!markupWithinLimit(xml, MAX_RSS_MARKUP_BYTES)) return [];
  const $ = cheerio.load(xml, { xml: true });
  return $('item').map((_, item) => {
    const $item = $(item);
    const source = $item.find('source').text().trim();
    const rawTitle = $item.find('title').text().trim();
    // Feed titles end with " - Source"; the source has its own field
    const title = source && rawTitle.endsWith(` - ${source}`)
      ? rawTitle.slice(0, -(source.length + 3))
      : rawTitle;
    const published = new Date($item.find('pubDate').text());
    const valid = !isNaN(published.getTime());

    return {
      title,
      link: $item.find('link').text().trim(),
      image: '',
      source,
      sourceUrl: $item.find('source').attr('url') ?? '',
      datetime: valid ? published.toISOString() : '',
      time: valid ? timeAgo(published, now) : '',
      articleType: 'regular',
    };
  }).get();
}

export default parseFeed;
