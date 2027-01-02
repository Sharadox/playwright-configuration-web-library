import { devices, type PlaywrightTestConfig } from "@playwright/test";
import { buildEnvironment } from "@sharadox/playwright-configuration-web-library/build-environment";
import type {
  PlaywrightOptions,
  StorageState,
} from "@sharadox/playwright-configuration-web-library/playwright-configuration/type";

/** The visual tests' files (screenshots), matched in each test's title path, which starts with its file. */
const VISUAL_TEST_FILE = /visual-end-to-end-test\.ts/;

/**
 * The Playwright configuration of a Next.js application: `?(*-)end-to-end-test.ts` files in `src/`, a 1440×900
 * desktop and a Pixel 7 phone (each leaving out the visual tests, `visual-end-to-end-test.ts`, with `skipVisualTests`),
 * screenshots kept in `snapshot/<project>/` beside each test with animations off and reduced motion, and the built
 * app started with `next start` on this machine's own address alone (127.0.0.1), given the target and branch the build
 * was made for (`.vercel/build.json`, from continuous integration's one build per run).
 *
 * @example
 * // playwright.config.ts
 * import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";
 * export default definePlaywrightConfiguration({ localStorage: { consent: JSON.stringify(answer) } });
 */
export function definePlaywrightConfiguration({
  port = Number(process.env.PORT ?? 3210),
  testDirectory = "src",
  serverCommand,
  localStorage,
  continuousIntegration = !!process.env.CI,
  skipVisualTests = process.env.PLAYWRIGHT_SKIP_VISUAL_TEST === "true",
  buildRoot = process.cwd(),
}: PlaywrightOptions = {}): PlaywrightTestConfig {
  const baseURL = `http://localhost:${port}`;
  const storageState: StorageState | undefined = localStorage && {
    cookies: [],
    origins: [
      { origin: baseURL, localStorage: Object.entries(localStorage).map(([name, value]) => ({ name, value })) },
    ],
  };
  // A project-level filter, unlike the command line's --grep-invert or file filters, also applies to the projects
  // others depend on (Playwright runs those in full, whatever the command line selects).
  const visual = skipVisualTests ? { grepInvert: VISUAL_TEST_FILE } : {};
  return {
    testDir: testDirectory,
    timeout: 120_000,
    testMatch: "**/?(*-)end-to-end-test.ts",
    snapshotPathTemplate: "{testDir}/{testFileDir}/snapshot/{projectName}/{arg}{ext}",
    fullyParallel: true,
    forbidOnly: continuousIntegration,
    retries: continuousIntegration ? 1 : 0,
    reporter: continuousIntegration ? [["github"], ["list"]] : "list",
    expect: { toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.001 } },
    use: { baseURL, reducedMotion: "reduce", trace: "retain-on-failure", ...(storageState ? { storageState } : {}) },
    projects: [
      { name: "desktop", ...visual, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
      { name: "phone", ...visual, use: { ...devices["Pixel 7"] } },
    ],
    webServer: {
      command: serverCommand ?? `pnpm exec next start -H 127.0.0.1 -p ${port}`,
      port,
      reuseExistingServer: !continuousIntegration,
      ...serverEnvironment(buildRoot),
    },
  };
}

/**
 * What the test server is given of the build's variables: its target (as `VERCEL_TARGET_ENV`) and branch
 * (`VERCEL_GIT_COMMIT_REF`), so pages drawn on request name the address the prerendered ones carry; never `VERCEL`,
 * `VERCEL_ENV` or `VERCEL_URL`, which keep test routes closed. Nothing for a build made on a laptop.
 */
function serverEnvironment(root: string): { env?: Record<string, string> } {
  const built = buildEnvironment(root);
  const target = built.VERCEL_TARGET_ENV || built.VERCEL_ENV;
  if (!target) return {};
  return { env: { VERCEL_TARGET_ENV: target, VERCEL_GIT_COMMIT_REF: built.VERCEL_GIT_COMMIT_REF ?? "" } };
}
