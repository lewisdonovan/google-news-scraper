import googleNewsScraper from 'google-news-scraper';

// 1. Keyword search with relative timeframe
const searchResults = await googleNewsScraper({
  searchTerm: 'OpenAI',
  timeframe: '1d',
  limit: 5,
  throwOnError: true,
});
console.log('Search results:', searchResults.length);

// 2. Date range search (YYYY-MM-DD)
const dateRangeResults = await googleNewsScraper({
  searchTerm: 'climate',
  after: '2026-01-01',
  before: '2026-01-31',
  limit: 5,
});
console.log('Date range results:', dateRangeResults.length);

// 3. Top stories for a country and language (UK English)
const ukTopStories = await googleNewsScraper({
  queryVars: { hl: 'en-GB', gl: 'GB', ceid: 'GB:en' },
  limit: 5,
});
console.log('UK top stories:', ukTopStories.length);

// 4. Localised keyword search (German news in Germany)
const germanNews = await googleNewsScraper({
  searchTerm: 'Bundesliga',
  queryVars: { hl: 'de', gl: 'DE', ceid: 'DE:de' },
  limit: 5,
});
console.log('German news:', germanNews.length);

// 5. Google News topic page (Technology)
const techTopic = await googleNewsScraper({
  baseUrl: 'https://news.google.com/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FtVnVHZ0pWVXlnQVAB',
  limit: 5,
});
console.log('Tech topic:', techTopic.length);
