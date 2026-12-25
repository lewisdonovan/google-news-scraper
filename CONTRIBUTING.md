# Contributing to google-news-scraper

Thanks for taking the time to contribute!

## Local setup

Requires **Node.js 20.19+**, **22.13+**, or **24+**.

```bash
git clone https://github.com/lewisdonovan/google-news-scraper.git
cd google-news-scraper
PUPPETEER_SKIP_DOWNLOAD=true npm ci
```

If you are also working on the MCP server in `mcp/`:

```bash
cd mcp && npm ci
```

## Running tests and checks

```bash
npm run typecheck      # TypeScript type checking
npm run build          # Compile TS and bundle CJS + ESM outputs
npm run test:coverage  # Run unit and integration tests with coverage
npm run test:exports   # Verify CJS require() and ESM import()
```

To run the live end-to-end smoke tests against Google News:

```bash
E2E=1 npx jest test/e2e
```

To run the MCP server tests:

```bash
cd mcp && npm test
```

## Pull requests

1. Open an issue first if you are proposing a large feature or breaking change.
2. Keep pull requests focused on one topic and add unit or integration tests for new behaviour.
3. Use [Conventional Commits](https://www.conventionalcommits.org/) for PR titles and commit messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) — releases are automated via `semantic-release`.
4. Make sure `npm run build`, `npm test`, and `npm run test:exports` pass before opening your PR.
