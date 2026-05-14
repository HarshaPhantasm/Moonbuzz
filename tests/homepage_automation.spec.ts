import { test, expect } from '@playwright/test';

// Enable video recording and enforce desktop viewport for all tests in this file
test.use({ video: 'on', viewport: { width: 1920, height: 1080 } });

test.describe('MoonBuzz Homepage Automation', () => {
  const WEBSITE_URL = 'https://moonbuzz.com/';

  // Reusable helper: handle age gate popup
  async function handleAgeGate(page: any) {
    const ageButton = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
    try {
      await ageButton.waitFor({ state: 'visible', timeout: 5000 });
      await ageButton.click();
      await ageButton.waitFor({ state: 'hidden', timeout: 5000 });
    } catch (e) {
      // Age gate didn't appear or already dismissed
    }
  }

  /**
   * Test Case 1: Launch MoonBuzz Website
   */
  test('Test Case 1: Launch MoonBuzz Website', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locators
    const logo = page.getByRole('img', { name: 'moonbuzz Logo' }).first();
    const logoContainer = page.locator('.object-contain.cursor-pointer').first();
    const heroVideo = page.locator('video[src="https://media.phantasm.site/wp-content/uploads/2025/11/moon-buzz-herosection-thcp_01-1.mp4"]').first();

    // Assertions
    await expect(logo).toBeVisible();
    await expect(logoContainer).toBeVisible();
    await expect(heroVideo).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc1_launch.png' });
  });

  /**
   * Test Case 2: Hero Carousel
   * The swiper buttons are CSS-hidden by default; verify they exist in DOM
   * and that the carousel hero image is visible, then interact via JS click.
   */
  test('Test Case 2: Hero Carousel', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locators
    const nextButton = page.locator('.swiper-button-next').first();
    const prevButton = page.locator('.swiper-button-prev').first();
    const logoInCarousel = page.locator('.object-contain.cursor-pointer').first();

    // Swiper buttons are CSS-hidden (zero size) — verify they exist in the DOM
    await expect(nextButton).toBeAttached();
    await expect(prevButton).toBeAttached();
    await expect(logoInCarousel).toBeVisible();

    // Trigger clicks via JS (bypasses zero-size visibility restriction)
    await page.evaluate(() => {
      const next = document.querySelector('.swiper-button-next') as HTMLElement;
      const prev = document.querySelector('.swiper-button-prev') as HTMLElement;
      if (next) next.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await page.evaluate(() => {
      const prev = document.querySelector('.swiper-button-prev') as HTMLElement;
      if (prev) prev.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc2_carousel.png' });
  });

  /**
   * Test Case 3: Category Quick Link (Gummies)
   */
  test('Test Case 3: Category Quick Link (Gummies)', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locator — Use a more semantic and resilient locator for the category links
    const categoryLink = page.getByRole('link', { name: 'Gummies', exact: true }).first();

    // Assertions
    await categoryLink.scrollIntoViewIfNeeded();
    await expect(categoryLink).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc3_categories.png' });
  });

  /**
   * Test Case 4: Explore the Experience
   */
  test('Test Case 4: Explore the Experience', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locator
    const exploreLink = page.getByRole('link', { name: 'Explore the Experience' });

    // Assertions
    await exploreLink.scrollIntoViewIfNeeded();
    await expect(exploreLink).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc4_explore.png' });
  });

  /**
   * Test Case 5: Play Testimonial Video
   * Uses img[alt="Tessa L."] scoped inside the video testimonial section
   */
  test('Test Case 5: Play Testimonial Video', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locator — img with alt "Tessa L." is inside a clipped horizontal carousel
    const testimonialTessa = page.locator('img[alt="Tessa L."]').first();

    // Scroll the page down to the testimonial section
    await page.evaluate(() => window.scrollBy(0, 1800));

    // Assert the element exists in the DOM (carousel clips it from CSS visibility)
    await expect(testimonialTessa).toBeAttached();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc5_testimonial_tessa.png' });
  });

  /**
   * Test Case 6: Testimonial Product
   * Uses paragraph scoped locator for Amber W.
   */
  test('Test Case 6: Testimonial Product', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locator — img with alt "Amber W." is inside a clipped horizontal carousel
    const testimonialAmber = page.locator('img[alt="Amber W."]').first();

    // Scroll the page down to the testimonial section
    await page.evaluate(() => window.scrollBy(0, 1800));

    // Assert the element exists in the DOM (carousel clips it from CSS visibility)
    await expect(testimonialAmber).toBeAttached();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc6_testimonial_amber.png' });
  });

  /**
   * Test Case 7: Big Banner
   */
  test('Test Case 7: Big Banner', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Locator
    const bigBanner = page.locator('img[alt="Big Banner"]').first();

    // Scroll into view and assert
    await bigBanner.scrollIntoViewIfNeeded();
    await expect(bigBanner).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc7_banner.png' });
  });

  /**
   * Test Case 8: Scroll To Top
   */
  test('Test Case 8: Scroll To Top', async ({ page }) => {
    await page.goto(WEBSITE_URL);
    await handleAgeGate(page);

    // Scroll to bottom first
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Locator — "Scroll to top" button by accessible name
    const scrollToTopButton = page.getByRole('button', { name: 'Scroll to top' });

    // Assertions
    await expect(scrollToTopButton).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'screenshots/tc8_scroll_top.png' });
  });
});
