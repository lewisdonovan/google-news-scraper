import expect from 'expect.js'

jest.mock('cheerio', () => ({
  load: () => {
    throw new RangeError('Maximum call stack size exceeded')
  },
}))

import getArticleContent from '../../dist/tsc/getArticleContent.js'

const html = `<html><head><meta name="description" content="Summary"></head><body><p>Article body text here.</p></body></html>`

const browserFor = () => ({
  newPage: async () => ({
    goto: async () => {},
    evaluate: async (fn) => fn.toString().includes('innerHTML') ? html : '',
    url: () => 'https://example.com/story',
    close: async () => {},
  }),
})

const article = { title: 'Story', link: 'https://example.com/story', image: '', authors: [] }

describe('getArticleContent metadata failure', () => {
  it('continues to Readability when getPageMetadata throws', async () => {
    const warns = []
    const log = { info() {}, warn: (...args) => warns.push(args), error() {} }
    const [result] = await getArticleContent({ articles: [article], browser: browserFor(), filterWords: [], logger: log })
    expect(warns.some(([msg]) => String(msg).includes('metadata could not be read'))).to.be(true)
    expect(result.contentStatus).to.equal('too_short')
    expect(result.authors).to.eql([])
    expect(result.excerpt).to.equal('Test excerpt')
    expect(result.canonicalUrl).to.equal('https://example.com/story')
  })
})