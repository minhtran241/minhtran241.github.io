import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Vercel serves these scripts only on its own platform.
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  );
});

test('loads without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(errors).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`is accessible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

test('never scrolls sideways, even with everything open', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    for (const details of document.querySelectorAll('details')) {
      details.open = true;
    }
  });
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('every link has a target, and outside links open a new tab', async ({
  page,
}) => {
  await page.goto('/');
  const broken = await page
    .locator('a')
    .evaluateAll((links) =>
      (links as HTMLAnchorElement[])
        .filter((link) =>
          link.origin === location.origin && link.hash
            ? !document.getElementById(link.hash.slice(1))
            : link.protocol !== 'mailto:' && link.target !== '_blank',
        )
        .map((link) => link.href),
    );
  expect(broken).toEqual([]);
});

test('news opens, and its links land on the paper', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Show more news').click();
  await page
    .getByRole('link', { name: 'Raspberry Pi edge computing prototype' })
    .click();
  await expect(page.locator('#prototype h3')).toBeInViewport();
});

test('a citation opens', async ({ page }) => {
  await page.goto('/');
  const paper = page.locator('#compression');
  await paper.getByText('Cite', { exact: true }).click();
  await expect(paper.locator('pre')).toBeVisible();
  await expect(paper.getByRole('button')).toHaveText('Copy BibTeX');
});

test('search engines and old addresses are served', async ({ request }) => {
  const cv = await request.get('/minh-tran-cv.pdf');
  expect(cv.headers()['content-type']).toBe('application/pdf');
  expect(cv.headers()['x-robots-tag']).toBe('noindex');
  for (const path of ['/robots.txt', '/sitemap.xml', '/opengraph-image']) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    expect(response.headers()['content-type'], path).not.toContain('html');
  }
  const old = await request.get('/blogs/anything', { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect((await request.get('/missing')).status()).toBe(404);
});
