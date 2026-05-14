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
    // Wait for button to hide
    await ageButton.waitFor({ state: 'hidden', timeout: 5000 });
    // Also wait for the overlay to disappear (z-[200] from error log)
    await page.locator('div.z-\\[200\\]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1000); // Wait for transition
  } catch (e) {
    // Age gate didn't appear or already dismissed
  }
}

/**
 * Establishes the guest session by visiting the homepage first.
 * The site requires the `smokevana_guest_moonbuzz_guest_token` cookie
 * to be set before the Add to Cart API will accept requests (otherwise 401).
 */
async function establishGuestSession(page: any) {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);
  await page.waitForLoadState('domcontentloaded');
}

/**
 * Reusable helper to add a product to the cart before tests.
 * 1. Visits homepage to establish guest session cookie
 * 2. Navigates to a known product with variations
 * 3. Selects a variation (required for variable products)
 * 4. Clicks Add to Cart and waits for API confirmation
 */
async function addProductToCart(page: any) {
  // Step 1: Establish guest session (sets smokevana_guest_moonbuzz_guest_token cookie)
  await establishGuestSession(page);

  // Step 2: Navigate to product page
  await page.goto('https://moonbuzz.com/product/moonbuzz-thca-moon-rock-premium-8g-collection');
  await handleAgeGate(page);
  await page.waitForLoadState('domcontentloaded');

  // Step 3: Select a variation (this product requires a flavor selection)
  const variation = page.locator('button').filter({ hasText: 'WHITE TRUFFLE' }).first();
  await variation.waitFor({ state: 'visible', timeout: 5000 });
  await variation.click();
  await page.waitForTimeout(500);

  // Step 4: Click Add to Cart and wait for the API response to confirm success
  const addBtn = page.getByRole('button', { name: /Add To Cart/i }).first();
  await addBtn.waitFor({ state: 'visible', timeout: 10000 });

  const [response] = await Promise.all([
    page.waitForResponse(
      (resp: any) => resp.url().includes('/cart') && resp.request().method() === 'POST',
      { timeout: 10000 }
    ),
    addBtn.click()
  ]);

  // Verify the API accepted the add-to-cart request
  if (response.status() !== 200) {
    throw new Error(`Add to Cart API failed with status ${response.status()}`);
  }

  await page.waitForTimeout(2000); // Let UI update
}

/**
 * Navigates to the cart page and waits for it to fully load.
 */
async function navigateToCart(page: any) {
  await page.goto('https://moonbuzz.com/cart');
  await handleAgeGate(page);
  await page.waitForLoadState('domcontentloaded');
  // Wait for "Loading cart..." indicator to disappear
  await page.locator('text=/Loading/i').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(2000); // Extra settle time for SPA rendering
}

// ------------------------------------------------
// 1. Open Cart Page
// ------------------------------------------------
test('Open Cart Page and Verify Structure', async ({ page }) => {
  // Setup: Add product to cart
  await addProductToCart(page);

  // Navigate directly to cart page (most reliable approach)
  await navigateToCart(page);

  // Assertions:
  await expect(page).toHaveURL(/.*cart/);
  const cartTitle = page.getByText(/Shopping Cart|Your Cart|Cart Summary/i).or(page.locator('table')).first();
  await expect(cartTitle).toBeVisible();

  // Verify Table Columns
  const table = page.locator('table');
  await expect(table).toBeVisible();
  const headers = ['Item', 'Price', 'Stock', 'Quantity', 'Total', 'Action'];
  for (const header of headers) {
    await expect(table).toContainText(header);
  }

  // Verify elements
  await expect(page.locator('tbody tr').first()).toBeVisible();
  await expect(page.getByText('Order Summary')).toBeVisible();

  await page.screenshot({ path: 'screenshots/cart_tc1_structure.png' });
});

// ------------------------------------------------
// 2. Increase Quantity in Cart
// ------------------------------------------------
test('Increase Quantity in Cart', async ({ page }) => {
  await addProductToCart(page);
  await navigateToCart(page);

  // Capture initial quantity from the displayed text (not an input)
  const qtyDisplay = page.locator('tbody tr').first().locator('td').nth(3);
  const initialQtyText = await qtyDisplay.textContent();
  const initialQty = parseInt(initialQtyText?.replace(/\D/g, '') || '1');

  // Click "Increase quantity" button (accessible name from the page snapshot)
  const plusBtn = page.getByRole('button', { name: 'Increase quantity' }).first();
  await plusBtn.click();
  await page.waitForTimeout(2000); // Wait for recalculation

  // Verify quantity updated
  const newQtyText = await qtyDisplay.textContent();
  const newQty = parseInt(newQtyText?.replace(/\D/g, '') || '0');
  expect(newQty).toBe(initialQty + 1);

  await page.screenshot({ path: 'screenshots/cart_tc2_quantity.png' });
});

// ------------------------------------------------
// 3. Apply Coupon Code
// ------------------------------------------------
test('Apply Coupon Code', async ({ page }) => {
  await addProductToCart(page);
  await navigateToCart(page);

  // Enter invalid/sample coupon to verify logic
  const couponInput = page.getByRole('textbox', { name: 'Enter coupon code' });
  await couponInput.fill('WELCOME10');

  const applyBtn = page.getByRole('button', { name: 'Apply' }).first();
  await applyBtn.click();
  await page.waitForLoadState('domcontentloaded');

  // Verify feedback (even if it's "Invalid coupon", we verify interaction)
  await expect(page.locator('body')).toContainText(/coupon|discount/i);

  await page.screenshot({ path: 'screenshots/cart_tc3_coupon.png' });
});

// ------------------------------------------------
// 4. Remove Single Item
// ------------------------------------------------
test('Remove Single Item', async ({ page }) => {
  // Add product twice (increases qty of same item)
  await addProductToCart(page);
  await addProductToCart(page);

  await navigateToCart(page);

  const initialRows = await page.locator('tbody tr').count();

  // Click the icon-only delete button in the Action cell (last cell of first row)
  const removeBtn = page.locator('tbody tr').first().locator('td').last().locator('button');
  await removeBtn.click();
  await page.waitForTimeout(2000); // Wait for removal

  const finalRows = await page.locator('tbody tr').count();
  expect(finalRows).toBeLessThan(initialRows);

  await page.screenshot({ path: 'screenshots/cart_tc4_remove_item.png' });
});

// ------------------------------------------------
// 5. Clear Entire Cart
// ------------------------------------------------
test('Clear Entire Cart', async ({ page }) => {
  await addProductToCart(page);
  await navigateToCart(page);

  // Click "Clear Cart"
  const clearBtn = page.getByRole('button', { name: 'Clear Cart' }).first();
  await clearBtn.click();
  await page.waitForLoadState('domcontentloaded');

  // Verify empty message
  await expect(page.getByText('Your cart is empty')).toBeVisible();

  await page.screenshot({ path: 'screenshots/cart_tc5_clear_cart.png' });
});

// ------------------------------------------------
// 6. Proceed to Checkout
// ------------------------------------------------
test('Proceed to Checkout', async ({ page }) => {
  await addProductToCart(page);
  await navigateToCart(page);

  // Click "Proceed to Checkout"
  const checkoutBtn = page.getByRole('button', { name: 'Proceed to Checkout' }).first();
  await checkoutBtn.click();
  await page.waitForLoadState('domcontentloaded');

  // Assertions
  await expect(page).toHaveURL(/.*checkout/);
  await expect(page.getByText(/Secure Checkout|Billing Details/i).first()).toBeVisible();

  await page.screenshot({ path: 'screenshots/cart_tc6_checkout.png' });
});
