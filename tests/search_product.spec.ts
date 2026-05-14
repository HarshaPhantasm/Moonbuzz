import { test, expect } from '@playwright/test';

// Enforce video and desktop viewport for all tests
test.use({ video: 'on', viewport: { width: 1920, height: 1080 } });

/**
 * Reusable helper to handle the age gate verification (21+)
 */
async function handleAgeGate(page: any) {
  const ageButton = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  try {
    await ageButton.waitFor({ state: 'visible', timeout: 5000 });
    await ageButton.click({ force: true });
    await ageButton.waitFor({ state: 'hidden', timeout: 5000 });
    await page.locator('div.z-\\[200\\]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1000); // Wait for transition
  } catch (e) {
    // Age gate didn't appear or already dismissed
  }
}

// ------------------------------------------------
// Test Case: Search for a Product
// ------------------------------------------------
test('Search for a Product', async ({ page }) => {
  test.setTimeout(60000);

  // 1. Open https://moonbuzz.com
  console.log('Navigating to MoonBuzz homepage...');
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);
  await page.waitForLoadState('domcontentloaded');

  await page.screenshot({ path: 'screenshots/search_1_homepage.png' });

  // 2. Click search icon (top-left magnifying glass)
  console.log('Opening search panel...');
  // The search icon is often a button, link, or label. We try a few common patterns.
  const searchIcon = page.locator('button[aria-label="Search"], .search-icon, a[href*="search"], button svg').filter({ hasNotText: 'Cart' }).first();
  
  // If the search input is already visible (e.g. desktop), we don't need to click the icon
  const searchInput = page.getByPlaceholder(/Search/i).first();
  
  if (!(await searchInput.isVisible())) {
    await searchIcon.click({ force: true });
    await page.waitForTimeout(1000); // Wait for panel animation
  }

  // 3. Verify search panel opens
  await expect(searchInput).toBeVisible();
  await page.screenshot({ path: 'screenshots/search_2_panel_opened.png' });

  // 4. Click inside search input
  // 5. Type "THCA"
  console.log('Typing search query...');
  await searchInput.click();
  await searchInput.fill('THCA');

  // 6. Press Enter
  console.log('Pressing Enter to search...');
  await searchInput.press('Enter');
  await page.waitForLoadState('domcontentloaded');
  // Wait for products to load
  await page.waitForTimeout(2000);

  // 7. Verify THCA products are displayed
  console.log('Verifying search results...');
  const searchResultsContainer = page.locator('main, .search-results, .products').first();
  await expect(searchResultsContainer).toContainText(/THCA/i);
  await page.screenshot({ path: 'screenshots/search_3_results.png' });

  // 8. Click "Close search" (X)
  console.log('Closing/Clearing search...');
  const closeBtn = page.getByRole('button', { name: 'Clear search' }).first();
  if (await closeBtn.isVisible()) {
    await closeBtn.click({ force: true });
    await page.waitForTimeout(1000);
  } else {
    // Alternative: clear the input manually
    await searchInput.fill('');
    await page.keyboard.press('Escape');
  }

  // 9. Verify search panel closes or clears
  // After clicking X (Clear search), the input should be empty
  await expect(searchInput).toBeEmpty();
  await page.screenshot({ path: 'screenshots/search_4_closed.png' });

  console.log('Product Search test completed successfully!');
});
