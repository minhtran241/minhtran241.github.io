import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, test } from '@playwright/test';

/** Rows slide in after a jump, and could slip from under a fast click. */
async function press(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const top = async () => (await target.boundingBox())?.y;
  await expect
    .poll(async () => {
      const before = await top();
      await target.page().waitForTimeout(100);
      return before === (await top());
    })
    .toBe(true);
  await target.click();
}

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
  await press(page.getByText('Show more news'));
  await press(
    page.getByRole('link', { name: 'Raspberry Pi edge computing prototype' }),
  );
  await expect(page.locator('#prototype h3')).toBeInViewport();
});

test('a citation opens', async ({ page }) => {
  await page.goto('/');
  const paper = page.locator('#compression');
  await press(paper.getByText('Cite', { exact: true }));
  await expect(paper.locator('pre')).toBeVisible();
  await expect(paper.getByRole('button')).toHaveText('Copy BibTeX');
});

test('search engines and shared links get real files', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const image = page.locator('meta[property="og:image"]');
  const canonical = page.locator('link[rel="canonical"]');
  const icon = page.locator('link[rel="icon"]');
  const files = {
    [(await icon.getAttribute('href')) ?? '']: 'image/svg+xml',
    '/robots.txt': 'text/plain',
    '/sitemap.xml': 'application/xml',
    '/apple-touch-icon.png': 'image/png',
    '/minh-tran-cv.pdf': 'application/pdf',
    [new URL((await image.getAttribute('content')) ?? '').pathname]:
      'image/png',
  };
  for (const [path, type] of Object.entries(files)) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    expect(response.headers()['content-type'], path).toContain(type);
  }
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /minh-tran-cv.pdf');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const home = new URL((await canonical.getAttribute('href')) ?? '').href;
  expect(sitemap).toContain(`<loc>${home}</loc>`);
  expect((await request.get('/missing')).status()).toBe(404);
});

test('the menu stays in view and marks each section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const height of [800, 1600]) {
    await page.setViewportSize({ width: 1280, height });
    await page.goto('/');
    for (const link of await page.locator('nav a').all()) {
      await link.click();
      await expect(link).toHaveAttribute('aria-current', 'location');
      await expect(link).toBeInViewport();
    }
  }
});

test('the menu never covers the focused link', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const covered = await page.evaluate(async () => {
    const menu = document.querySelector('nav')?.offsetHeight ?? 0;
    const names: (string | null)[] = [];
    for (const element of document.querySelectorAll<HTMLElement>(
      'main a, main summary',
    )) {
      if (!element.checkVisibility()) continue;
      window.scrollTo(0, document.body.scrollHeight);
      const covered = () => element.getBoundingClientRect().top < menu;
      // Safari scrolls to a focused element a little later, and now and then
      // drops that scroll right after another one. Focusing again does not move
      // an element that is on screen, so one under the menu still counts.
      for (let tries = 0; tries < 5 && covered(); tries++) {
        element.blur();
        element.focus();
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      if (covered()) names.push(element.textContent);
    }
    return names;
  });
  expect(covered).toEqual([]);
});

test('one command example is open at a time', async ({ page }) => {
  await page.goto('/');
  const examples = page.locator('figure details[name]');
  await press(examples.nth(2).locator('summary'));
  await expect(examples.nth(2).locator('li').first()).toBeVisible();
  await expect(examples.nth(0)).not.toHaveAttribute('open');
});

test('an example plays again each time it opens', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('figure details[name]').first();
  const second = page.locator('figure details[name]').nth(1);
  await press(second.locator('summary'));
  await first.locator('summary').click();
  const step = first.locator('li').last();
  expect(await step.evaluate((element) => element.getAnimations().length)).toBe(
    1,
  );
  await expect(first.locator('summary')).toContainText('Refused');
  await expect(second.locator('li').first()).toBeHidden();
});

test('the menu marker follows the pointer and goes back', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'needs a mouse');
  await page.goto('/#research');
  const marker = page.locator('nav span[aria-hidden]');
  const left = async (selector: string) =>
    (await page.locator(selector).boundingBox())?.x ?? 0;
  const at = async () => (await marker.boundingBox())?.x ?? 0;
  await expect.poll(at).toBeCloseTo(await left('nav a[href="#research"]'), 0);
  // Not `hover`, which may scroll the page first.
  await page.mouse.move((await left('nav a[href="#honors"]')) + 20, 25);
  await expect.poll(at).toBeCloseTo(await left('nav a[href="#honors"]'), 0);
  await page.mouse.move(640, 600);
  await expect.poll(at).toBeCloseTo(await left('nav a[href="#research"]'), 0);
});

test('a menu link lands with its title fully shown under the menu', async ({
  page,
}) => {
  await page.goto('/');
  for (const id of ['research', 'experience', 'education']) {
    await page.locator(`nav a[href="#${id}"]`).click();
    const shift = () =>
      page.evaluate((name) => {
        const title = document.querySelector(`#${name} h2 span span`);
        const menu = document.querySelector('nav');
        if (!title || !menu) return 'missing';
        const { top, bottom } = title.getBoundingClientRect();
        const moved = getComputedStyle(title).translate;
        const under = top >= menu.getBoundingClientRect().bottom;
        return moved === 'none' && under && bottom < window.innerHeight;
      }, id);
    await expect.poll(shift).toBe(true);
  }
});

test('pictures load, stay small and leave the title readable', async ({
  page,
}) => {
  await page.goto('/');
  const pictures = page.locator('.picture');
  expect(await pictures.count()).toBeGreaterThan(0);
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    const image = picture.locator('img');
    await expect
      .poll(() => image.evaluate((e: HTMLImageElement) => e.naturalWidth))
      .toBeGreaterThan(0);
    const [box, title] = await Promise.all([
      picture.boundingBox(),
      picture.locator('xpath=ancestor::li//h3').boundingBox(),
    ]);
    expect(box?.width).toBeLessThanOrEqual(160);
    expect(title?.width).toBeGreaterThan(150);
  }
});

test('the grid answers a press and then comes to rest', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('header canvas');
  const picture = () =>
    canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const box = await canvas.boundingBox();
  if (!box) throw new Error('no canvas');
  const x = box.x + box.width * 0.8;
  const y = box.y + box.height * 0.5;

  // Held, dragged off the grid and clicked in haste: nothing may stay stuck.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y + 20, { steps: 5 });
  await page.mouse.up();
  for (let i = 0; i < 8; i++) await page.mouse.click(x, y);
  const moves = async () => {
    const before = await picture();
    await page.waitForTimeout(300);
    return before !== (await picture());
  };
  expect(await moves()).toBe(true);
  // The headline taps it too, until its last word has landed.
  await expect.poll(moves, { timeout: 20_000 }).toBe(false);
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
});
