import expect from 'expect.js'
import parseFeed from '../../dist/tsc/parseFeed.js'
import { getPageMetadata } from '../../dist/tsc/pageMetadata.js'

function nestedRss(n) {
  let body = '<item><title>t</title><link>u</link><pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate></item>'
  for (let i = 0; i < n; i++) body = `<wrap>${body}</wrap>`
  return `<rss><channel>${body}</channel></rss>`
}

function nestedHtml(n) {
  let body = 't'
  for (let i = 0; i < n; i++) body = `<w>${body}</w>`
  return `<html><head><meta name="description" content="d"></head><body>${body}</body></html>`
}

const bench = (name, fn) => {
  const t0 = performance.now()
  let err = null
  try {
    fn()
  } catch (e) {
    err = e
  }
  const ms = performance.now() - t0
  return { name, ms: +ms.toFixed(1), err: err ? `${err.name}: ${String(err.message).slice(0, 80)}` : null }
}

describe('markup nesting timing', () => {
  it('records cheerio paths after depth guards (used in review)', () => {
    const results = [
      bench('parseFeed nested 8000', () => parseFeed(nestedRss(8000))),
      bench('parseFeed nested 12000', () => parseFeed(nestedRss(12000))),
      bench('parseFeed ~100KB flat', () => parseFeed(
        `<rss><channel>${'<item><title>a</title><link>b</link></item>'.repeat(2500)}</channel></rss>`
      )),
      bench('getPageMetadata nested 8000', () => getPageMetadata(nestedHtml(8000), 'https://ex.com')),
      bench('getPageMetadata nested 12000', () => getPageMetadata(nestedHtml(12000), 'https://ex.com')),
      bench('getPageMetadata ~100KB flat', () => getPageMetadata(
        `<html><head>${'<meta name="x" content="y">'.repeat(5000)}</head><body>x</body></html>`,
        'https://ex.com'
      )),
    ]
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(results))
    for (const r of results) {
      expect(r.err).to.equal(null)
      expect(r.ms).to.be.below(2000)
    }
  })
})