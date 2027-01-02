import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";
import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";

afterEach(() => vi.unstubAllEnvs());

describe("definePlaywrightConfiguration", () => {
  test("tests the built app on a desktop and a phone", () => {
    vi.stubEnv("PORT", "");
    vi.stubEnv("CI", "");
    const configuration = definePlaywrightConfiguration({ port: 4000, continuousIntegration: false });
    expect(configuration).toMatchObject({
      testDir: "src",
      testMatch: "**/?(*-)end-to-end-test.ts",
      snapshotPathTemplate: "{testDir}/{testFileDir}/snapshot/{projectName}/{arg}{ext}",
      retries: 0,
      reporter: "list",
      forbidOnly: false,
      use: { baseURL: "http://localhost:4000", reducedMotion: "reduce" },
      webServer: { command: "pnpm exec next start -H 127.0.0.1 -p 4000", port: 4000, reuseExistingServer: true },
    });
    expect(configuration.projects!.map((project) => project.name)).toEqual(["desktop", "phone"]);
    expect(configuration.projects![0]!.use!.viewport).toEqual({ width: 1440, height: 900 });
    expect(configuration.use).not.toHaveProperty("storageState");
  });

  test("starts every test with the given local storage", () => {
    const configuration = definePlaywrightConfiguration({ port: 4000, localStorage: { consent: "{}" } });
    expect(configuration.use!.storageState).toEqual({
      cookies: [],
      origins: [{ origin: "http://localhost:4000", localStorage: [{ name: "consent", value: "{}" }] }],
    });
  });

  test("reads the port and continuous integration from the environment", () => {
    vi.stubEnv("PORT", "5000");
    vi.stubEnv("CI", "true");
    const configuration = definePlaywrightConfiguration({ serverCommand: "pnpm start", testDirectory: "source" });
    expect(configuration).toMatchObject({
      testDir: "source",
      retries: 1,
      // GitHub annotations, and every test with its duration in the log, to see which ones cost the time.
      reporter: [["github"], ["list"]],
      forbidOnly: true,
      use: { baseURL: "http://localhost:5000" },
      webServer: { command: "pnpm start", port: 5000, reuseExistingServer: false },
    });
  });

  test("falls back to port 3210", () => {
    vi.stubEnv("PORT", undefined as unknown as string);
    delete process.env.PORT;
    expect(definePlaywrightConfiguration().use!.baseURL).toBe("http://localhost:3210");
  });

  test("leaves the visual tests out of every project when asked, dependencies included", () => {
    vi.stubEnv("PLAYWRIGHT_SKIP_VISUAL_TEST", "");
    expect(definePlaywrightConfiguration().projects!.map((project) => project.grepInvert)).toEqual([
      undefined,
      undefined,
    ]);
    vi.stubEnv("PLAYWRIGHT_SKIP_VISUAL_TEST", "true");
    for (const configuration of [
      definePlaywrightConfiguration(),
      definePlaywrightConfiguration({ skipVisualTests: true }),
    ]) {
      for (const project of configuration.projects!) {
        expect(project.grepInvert).toEqual(/visual-end-to-end-test\.ts/);
        expect((project.grepInvert as RegExp).test("app/[locale]/visual-end-to-end-test.ts the bar looks right")).toBe(
          true,
        );
        expect((project.grepInvert as RegExp).test("app/[locale]/end-to-end-test.ts visually")).toBe(false);
      }
    }
    expect(definePlaywrightConfiguration({ skipVisualTests: false }).projects![0]!.grepInvert).toBeUndefined();
  });

  test("the built app listens on this machine's own address alone: nothing else can reach its test routes", () => {
    expect(definePlaywrightConfiguration({ port: 4000 }).webServer).toMatchObject({
      command: "pnpm exec next start -H 127.0.0.1 -p 4000",
    });
  });

  test("gives the server the target and branch the build was made for, never a Vercel marker", () => {
    const root = mkdtempSync(join(tmpdir(), "playwright-configuration-"));
    mkdirSync(join(root, ".vercel"));
    writeFileSync(
      join(root, ".vercel/build.json"),
      JSON.stringify({
        buildId: "be751d55bec7-1-1",
        target: "preview",
        environment: {
          VERCEL_ENV: "preview",
          VERCEL_TARGET_ENV: "preview",
          VERCEL_GIT_COMMIT_REF: "menu.development",
          VERCEL_BRANCH_URL: "menu.development.sharadox.com",
        },
      }),
    );
    const server = definePlaywrightConfiguration({ port: 4000, buildRoot: root }).webServer as { env?: object };
    // Pages drawn on request then name the same address as the prerendered ones; VERCEL, VERCEL_ENV and VERCEL_URL
    // stay unset, so the test routes' gate holds.
    expect(server.env).toEqual({ VERCEL_TARGET_ENV: "preview", VERCEL_GIT_COMMIT_REF: "menu.development" });
    writeFileSync(join(root, ".vercel/build.json"), JSON.stringify({ environment: { VERCEL_ENV: "production" } }));
    expect((definePlaywrightConfiguration({ buildRoot: root }).webServer as { env?: object }).env).toEqual({
      VERCEL_TARGET_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "",
    });
    const laptop = mkdtempSync(join(tmpdir(), "playwright-configuration-"));
    expect(definePlaywrightConfiguration({ port: 4000, buildRoot: laptop }).webServer).not.toHaveProperty("env");
  });
});
