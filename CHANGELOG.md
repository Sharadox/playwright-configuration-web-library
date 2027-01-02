# Changelog

What changed in each version of `@sharadox/playwright-configuration-web-library`, newest first.

## 0.3.0

The built app listens on 127.0.0.1 alone (next start -H 127.0.0.1), so no other machine reaches its test routes, and is given the target and branch the build was made for (VERCEL_TARGET_ENV and VERCEL_GIT_COMMIT_REF from .vercel/build.json; never VERCEL, VERCEL_ENV or VERCEL_URL), so pages drawn on request name the address the prerendered ones carry. build-environment: buildEnvironment, the variables the build under test was made with, for a test's expected address. Documentation from its JSDoc: documentation.json, llms.txt and a short README, written by documentation-generate; a shorter agent guide.

## 0.2.0

skipVisualTests (PLAYWRIGHT_SKIP_VISUAL_TEST=true by default): every project leaves out visual-end-to-end-test.ts files through its own grepInvert, which, unlike the command line's filters, also reaches the projects others depend on.

## 0.1.4

License hub layout (LICENSE.md, texts in source/license), AGENTS.md, flat workspace paths, verb-named scripts and changelog entries for every version; no change to the code.

## 0.1.3

Workflows from git-hub-action-library v0.2.2: npm Trusted Publishing only

## 0.1.2

In continuous integration, every test is listed with its duration (the list reporter beside GitHub's annotations), to see which tests cost the time.

## 0.1.1

- American English; engines follows the Node.js LTS (#1)

## 0.1.0

- Start playwright-configuration-web-library (0.1.0)
