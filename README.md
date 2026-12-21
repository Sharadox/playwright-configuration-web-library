# @sharadox/playwright-configuration-web-library

Shared [Playwright](https://playwright.dev) configuration for Sharadox Next.js applications.

- **Test files:** `?(*-)end-to-end-test.ts` in `src/`, run on a 1440×900 desktop Chrome and a Pixel 7 phone.
- **Screenshots:** kept in `snapshot/<project>/` beside each test, with animations disabled, reduced motion and a 0.1% pixel tolerance.
- **App server:** the built app starts with `next start` on port 3210 (or `PORT`); a running server is reused locally.
- **In continuous integration:** retries once, forbids `.only` and reports in GitHub's format.
- **Starting storage (optional):** local storage every test starts with, for example a cookie-consent answer so banners stay out of the way.

## Install

```sh
pnpm add -D @playwright/test @sharadox/playwright-configuration-web-library
```

## Use

```ts
// playwright.config.ts
import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";

export default definePlaywrightConfiguration({
  localStorage: { consent: JSON.stringify({ version: 1, granted: { required: true }, date: "2026-01-01T00:00:00Z" }) },
});
```

## API

`definePlaywrightConfiguration(options?)` from `…/playwright-configuration` returns a `PlaywrightTestConfig`.

| Option                  | Default                            | Meaning                                              |
| ----------------------- | ---------------------------------- | ---------------------------------------------------- |
| `port`                  | `PORT` or `3210`                   | Where the app under test listens                     |
| `testDirectory`         | `"src"`                            | Folder with the tests                                |
| `serverCommand`         | `pnpm exec next start -p <port>`   | How to serve the built app                           |
| `localStorage`          | none                               | Entries every test starts with (`name → value`)      |
| `continuousIntegration` | `!!process.env.CI`                 | Retries, `forbidOnly`, GitHub reporter               |
| `skipVisualTests`       | `PLAYWRIGHT_SKIP_VISUAL_TEST=true` | Every project leaves out `visual-end-to-end-test.ts` |

`skipVisualTests` sets each project's `grepInvert`, so it also reaches the projects others depend on (Playwright runs those in full, whatever `--grep-invert` or a file filter on the command line says): `PLAYWRIGHT_SKIP_VISUAL_TEST=true pnpm playwright test` runs every browser test but the screenshots, which `pnpm playwright test visual` then runs alone.

A test that needs a fresh browser opens its own context: `browser.newContext({ storageState: { cookies: [], origins: [] } })`.

## Develop

`pnpm verify` runs formatting, lint, type-check, tests with 100% coverage and the build. Branches follow `<feature>.development` → `development` → `index`, and releases are `v<version>` tags on `index`.

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.
