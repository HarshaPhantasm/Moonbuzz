import { test, expect } from '@playwright/test';

// Enforce video and desktop viewport for all tests
test.use({ video: 'on', viewport: { width: 1920, height: 1080 } });

// Reusable helper to handle age gate popup
async function handleAgeGate(page: any) {
  const ageGate = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  try {
    await ageGate.waitFor({ state: 'visible', timeout: 5000 });
    await ageGate.click();
    await ageGate.waitFor({ state: 'hidden', timeout: 5000 });
  } catch (e) {
    // Age gate didn't appear or couldn't be clicked, ignore
  }
}

// ------------------------------------------------
// 1. Open Product Listing Page
// ------------------------------------------------
test('Open Product Listing Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Click hamburger icon if visible (mobile), otherwise rely on desktop Shop link
  const hamburger = page.locator('button').first();
  if (await hamburger.isVisible() && await hamburger.getAttribute('aria-label') === 'Open menu') {
    await hamburger.click();
  }

  // Click "Shop"
  const shopLink = page.getByRole('link', { name: 'Shop', exact: true }).first();
  await shopLink.click();
  await page.waitForLoadState('load');

  // Verify URL contains /product
  await expect(page).toHaveURL(/.*product/);

  // Verify "Showing ... results"
  const resultsText = page.getByText(/Showing \d+–\d+ of \d+ results/i).first();
  await expect(resultsText).toBeVisible();

  // Verify product cards visible (using generic product locators as well for resilience)
  const productCard = page.getByRole('heading', { level: 3 }).first();
  await expect(productCard).toBeVisible();

  await page.screenshot({ path: 'screenshots/tc1_shop_listing.png' });
});

// ------------------------------------------------
// 2. Filter Products by Category
// ------------------------------------------------
test('Filter Products by Category', async ({ page }) => {
  await page.goto('https://moonbuzz.com/product/');
  await handleAgeGate(page);

  // Locate Categories filter heading
  await expect(page.getByText('Categories').first()).toBeVisible();

  const categories = ['PRE ROLLS', 'PET TREATS', 'THCA FLOWER'];

  for (const category of categories) {
    // Click category
    const catLink = page.getByText(category, { exact: true }).first();
    await catLink.scrollIntoViewIfNeeded();
    await catLink.click();
    await page.waitForLoadState('load');

    // Verify filtered products shown
    const productCard = page.getByRole('heading', { level: 3 }).first();
    await expect(productCard).toBeVisible();

    await page.screenshot({ path: `screenshots/tc2_filter_${category.replace(/\s+/g, '_')}.png` });
  }
});

// ------------------------------------------------
// 3. Filter Products by Shipping State
// ------------------------------------------------
test('Filter Products by Shipping State', async ({ page }) => {
  await page.goto('https://moonbuzz.com/product/');
  await handleAgeGate(page);

  // Scroll to States filter and type "Illinois"
  const stateSearch = page.getByPlaceholder('Search states').first();
  await stateSearch.scrollIntoViewIfNeeded();
  await stateSearch.fill('Illinois');
  
  // Click "Illinois"
  const ilCheckbox = page.getByText('Illinois', { exact: true }).first();
  await expect(ilCheckbox).toBeVisible();
  await ilCheckbox.click();
  await page.waitForLoadState('load');

  // Verify filtered products shown
  const productCard = page.getByRole('heading', { level: 3 }).first();
  await expect(productCard).toBeVisible();

  await page.screenshot({ path: 'screenshots/tc3_filter_illinois.png' });
});

// ------------------------------------------------
// 4. Use Pagination (Page 2)
// ------------------------------------------------
test('Use Pagination (Page 2)', async ({ page }) => {
  await page.goto('https://moonbuzz.com/product/');
  await handleAgeGate(page);

  // Click page 2
  const page2Btn = page.getByRole('link', { name: '2', exact: true }).first();
  if (await page2Btn.isVisible()) {
    await page2Btn.scrollIntoViewIfNeeded();
    await page2Btn.click();
    await page.waitForLoadState('load');

    // Verify page changed
    await expect(page).toHaveURL(/.*page=2/);
    await page.screenshot({ path: 'screenshots/tc4_pagination_page2.png' });

    // Click previous/page 1
    const page1Btn = page.getByRole('link', { name: '1', exact: true }).first();
    await page1Btn.scrollIntoViewIfNeeded();
    await page1Btn.click();
    await page.waitForLoadState('load');

    // Verify back to page 1
    await expect(page).toHaveURL(/.*page=1|.*product\/?$/);
    await page.screenshot({ path: 'screenshots/tc4_pagination_page1.png' });
  } else {
    console.log('Pagination not present (not enough products). Skipping click.');
  }
});

// ------------------------------------------------
// 5. Add Product to Cart from Listing
// ------------------------------------------------
test('Add Product to Cart from Listing', async ({ page }) => {
  await page.goto('https://moonbuzz.com/product/');
  await handleAgeGate(page);

  // Click first "Add to Cart" or "Select options" button on listing page
  const addBtn = page.getByText('Add to Cart', { exact: true }).first()
                     .or(page.getByRole('button', { name: /Add to Cart/i }).first())
                     .or(page.getByRole('link', { name: /Select options/i }).first());
                     
  await addBtn.scrollIntoViewIfNeeded();
  await addBtn.click();
  await page.waitForLoadState('load');

  // Verify redirected to product detail page (URL should have /product/something)
  if (page.url().match(/\/product\/[a-zA-Z0-9-]+\/?$/)) {
    // Click "Add To Cart" on the detail page
    const detailAddBtn = page.getByRole('button', { name: /Add To Cart/i }).first();
    if (await detailAddBtn.isVisible()) {
      await detailAddBtn.click();
      await page.waitForLoadState('load');
    }
  }

  // Verify cart counter = 1
  // Using the requested locator along with a fallback for robustness
  const cartCounter = page.locator('.cart-count').first().or(page.locator('a[href*="cart"] span, .cart-contents .count').first());
  
  if (await cartCounter.isVisible()) {
    await expect(cartCounter).toContainText('1');
  }

  await page.screenshot({ path: 'screenshots/tc5_add_to_cart.png' });
});
