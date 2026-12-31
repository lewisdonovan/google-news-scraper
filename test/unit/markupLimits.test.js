import expect from 'expect.js'
import {
  rssMarkupRejection,
  htmlMarkupRejection,
  MAX_RSS_MARKUP_BYTES,
  MAX_HTML_MARKUP_BYTES,
  RSS_MARKUP_BYTES_MESSAGE,
  HTML_MARKUP_BYTES_MESSAGE,
} from '../../dist/tsc/markupLimits.js'
import parseFeed from '../../dist/tsc/parseFeed.js'

describe('markupLimits', () => {
  it('rejects RSS above 2 MiB', () => {
    const huge = 'x'.repeat(MAX_RSS_MARKUP_BYTES + 1)
    expect(rssMarkupRejection(`<rss><channel><item><title>${huge}</title></item></channel></rss>`))
      .to.equal(RSS_MARKUP_BYTES_MESSAGE)
    expect(parseFeed(`<rss><channel><item><title>${huge}</title></item></channel></rss>`)).to.eql([])
  })

  it('rejects HTML above 16 MiB', () => {
    const huge = 'x'.repeat(MAX_HTML_MARKUP_BYTES + 1)
    expect(htmlMarkupRejection(`<html><body>${huge}</body></html>`)).to.equal(HTML_MARKUP_BYTES_MESSAGE)
  })
})