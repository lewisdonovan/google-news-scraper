import expect from 'expect.js'
import {
  markupTagDepthExceeds,
  rssMarkupRejection,
  htmlMarkupRejection,
  MAX_MARKUP_TAG_DEPTH,
  MAX_RSS_MARKUP_BYTES,
  RSS_MARKUP_BYTES_MESSAGE,
  RSS_MARKUP_DEPTH_MESSAGE,
} from '../../dist/tsc/markupLimits.js'
import parseFeed from '../../dist/tsc/parseFeed.js'
import { getPageMetadata } from '../../dist/tsc/pageMetadata.js'

const nested = (n, tag = 'w') => {
  let out = 't'
  for (let i = 0; i < n; i++) out = `<${tag}>${out}</${tag}>`
  return out
}

describe('markupLimits', () => {
  it('allows a large flat HTML page', () => {
    const html = `<html><head>${'<meta name="x" content="y">'.repeat(5000)}</head><body>ok</body></html>`
    expect(htmlMarkupRejection(html)).to.equal(null)
    expect(getPageMetadata(html, 'https://ex.com').excerpt).to.equal('')
  })

  it('treats void tags and unclosed markup without false depth trips', () => {
    const html = '<html><head><meta charset=utf-8><link rel=canonical href=/><br><img src=x></head><body><p>hi'
    expect(markupTagDepthExceeds(html, MAX_MARKUP_TAG_DEPTH)).to.be(false)
    expect(htmlMarkupRejection(html)).to.equal(null)
  })

  it('rejects deeply nested markup before cheerio runs', () => {
    const deep = nested(MAX_MARKUP_TAG_DEPTH + 50)
    expect(markupTagDepthExceeds(deep, MAX_MARKUP_TAG_DEPTH)).to.be(true)
    expect(htmlMarkupRejection(`<html><body>${deep}</body></html>`)).to.equal(
      'Page HTML exceeds the maximum allowed nesting depth'
    )
    expect(() => getPageMetadata(`<html><body>${nested(8000)}</body></html>`, 'https://ex.com')).to.not.throwException()
  })

  it('rejects oversized RSS by bytes and depth', () => {
    const huge = 'x'.repeat(MAX_RSS_MARKUP_BYTES + 1)
    expect(rssMarkupRejection(`<rss><channel><item><title>${huge}</title></item></channel></rss>`))
      .to.equal(RSS_MARKUP_BYTES_MESSAGE)
    let inner = '<item><title>t</title><link>u</link></item>'
    for (let i = 0; i < MAX_MARKUP_TAG_DEPTH + 5; i++) inner = `<wrap>${inner}</wrap>`
    const rss = `<rss><channel>${inner}</channel></rss>`
    expect(rssMarkupRejection(rss)).to.equal(RSS_MARKUP_DEPTH_MESSAGE)
    expect(parseFeed(rss)).to.eql([])
  })
})