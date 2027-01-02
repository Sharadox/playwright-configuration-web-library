Shared [Playwright](https://playwright.dev) configuration for Sharadox Next.js applications.

- **Test files:** `?(*-)end-to-end-test.ts` in `src/`, run on a 1440×900 desktop Chrome and a Pixel 7 phone.
- **Screenshots:** kept in `snapshot/<project>/` beside each test, with animations disabled, reduced motion and a 0.1% pixel tolerance.
- **App server:** the built app starts with `next start` on port 3210 (or `PORT`); a running server is reused locally.
- **In continuous integration:** retries once, forbids `.only` and reports in GitHub's format.
- **Starting storage (optional):** local storage every test starts with, for example a cookie-consent answer so banners stay out of the way.

## Use

```ts
// playwright.config.ts
import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";

export default definePlaywrightConfiguration({
  localStorage: { consent: JSON.stringify({ version: 1, granted: { required: true }, date: "2026-01-01T00:00:00Z" }) },
});
```
