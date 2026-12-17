import { expect, test } from "@playwright/test";
import { StarkScan } from "@stark-lab-inc/playwright";

const projectToken = process.env.STARK_PROJECT_TOKEN;

test.beforeEach(async ({ page }) => {
  await page.goto("https://www.getstark.co/demos/teamsync/");
  await expect(page.getByRole("link", { name: "Try TeamSync" })).toBeVisible();
});

// The TeamSync demo page has known accessibility issues, so these tests set limits that
// catch regressions. For your own site, lower the limits as you fix issues, aiming for 0.

test("whole page stays within its accessibility limits", async ({ page }) => {
  const results = await StarkScan(page.mainFrame(), {
    wcagVersion: "2.2",
    conformanceLevel: "AA",
  });

  expect(results.failed).toBeLessThan(30);

  // The Stark Score: the percentage of scanned elements with no violations.
  expect(results.score).toBeGreaterThan(70);

  // Results are also grouped by WCAG guideline. 1.1 is "Text Alternatives".
  expect(results.resultsByCriteria["1.1"]?.failed ?? 0).toBeLessThan(2);
});

test("hero section stays within its accessibility limits", async ({ page }) => {
  const results = await StarkScan(page.mainFrame(), {
    elementSelector: "#Hero",
    // "surface" (the default) scans only the element, "shallow" adds its direct
    // children, and "deep" scans everything inside it.
    scanDepth: "deep",
  });

  expect(results.failed).toBeLessThan(5);
});

test("high severity accessible name issues stay within limits", async ({ page }) => {
  const results = await StarkScan(page.mainFrame(), {
    severity: ["high"],
    category: ["Accessible Names"],
  });

  expect(results.failed).toBeLessThan(2);
});

test("sends results to Stark", async ({ page }) => {
  test.skip(!projectToken, "Set STARK_PROJECT_TOKEN to send results to Stark");

  // Each scan you send needs a name that is unique within your Stark project. The page's
  // URL is sent along with the results.
  await StarkScan(page.mainFrame(), {
    sendResults: "errorOnFailure",
    name: "TeamSync home page (Playwright)",
    token: projectToken!,
  });
});
