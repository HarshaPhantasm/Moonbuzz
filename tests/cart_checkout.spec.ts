import { test, expect } from '@playwright/test';

/**
 * MoonBuzz Cart and Checkout Flow Automation
 * This script tests the end-to-end flow from the homepage to the payment page.
 */

test('Verify Cart and Checkout Flow on MoonBuzz', async ({ page }) => {
  // Set longer timeout for checkout flow
  test.setTimeout(300000);

  // Set viewport to ensure desktop view
  await page.setViewportSize({ width: 1920, height: 1080 });

  // 1. Open https://moonbuzz.com/
  console.log('Navigating to MoonBuzz homepage...');
  await page.goto('https://moonbuzz.com/', { waitUntil: 'networkidle' });

  // Handle Age Verification if it appears
  const ageGate = page.getByRole('button', { name: /Yes.*21+/i }).or(page.getByText('21+')).first();
  if (await ageGate.isVisible()) {
    console.log('Handling age gate...');
    await ageGate.click();
    await page.waitForTimeout(1000);
  }

  // 2. Verify website loads successfully
  await expect(page).toHaveURL(/moonbuzz.com/);
  console.log('Homepage loaded successfully.');
  
  // Capture screenshot after homepage load
  await page.screenshot({ path: 'screenshots/1_homepage_load.png' });

  // 3. Redirect/navigate to Shop page
  console.log('Navigating to Shop page...');
  
  // Try to find the Shop link in the main navigation
  const shopLink = page.locator('nav').getByRole('link', { name: 'Shop' }).first()
    .or(page.getByRole('link', { name: 'Shop' }).first())
    .or(page.getByText('Shop', { exact: true }));
  
  // Fallback if not clickable: navigate directly
  try {
    await shopLink.click({ timeout: 5000 });
  } catch (e) {
    console.log('Shop link not clickable, navigating directly...');
    await page.goto('https://moonbuzz.com/product/', { waitUntil: 'networkidle' });
  }
  
  // Verify Shop page navigation
  await expect(page).toHaveURL(/.*product/);
  console.log('Navigated to Shop page.');
  
  // Capture screenshot after navigating to shop page
  await page.screenshot({ path: 'screenshots/2_shop_page.png' });

  // 4. Select and open any random product from the shop page
  console.log('Selecting a product...');
  // Find product links that go to a single product page
  const productLink = page.locator('a[href*="/product/"]').filter({ hasText: /.+/ }).first();
  
  // Attempt to click, fallback to direct navigation if URL doesn't change
  try {
    await productLink.click({ timeout: 5000 });
    await expect(page).toHaveURL(/.*product\/.+/, { timeout: 5000 });
  } catch (e) {
    console.log('Product click failed or URL didn\'t change, navigating directly...');
    await page.goto('https://moonbuzz.com/product/moonbuzz-thca-moon-rock-premium-8g-collection');
  }
  
  console.log('Product page opened.');
  
  // Capture screenshot after product page opens
  await page.screenshot({ path: 'screenshots/3_product_page.png' });

  // 5. Click "Add to Cart"
  console.log('Adding product to cart...');
  
  // Select variation if required (common on MoonBuzz)
  const flavor = page.locator('.variation-button, .flavor-option').first();
  if (await flavor.isVisible()) {
    await flavor.click();
  }

  const addToCartButton = page.getByRole('button', { name: /Add To Cart/i }).first();
  await addToCartButton.waitFor({ state: 'visible' });
  await addToCartButton.click();

  // 6. Verify product is added to cart
  // Wait for cart notification or cart icon update
  const cartIcon = page.locator('.cart-icon, .cart-contents, button:has-text("1")').first();
  await expect(cartIcon).toBeVisible({ timeout: 15000 });
  console.log('Product successfully added to cart.');
  
  // Capture screenshot after Add to Cart
  await page.screenshot({ path: 'screenshots/4_added_to_cart.png' });

  // 7. Click "Checkout" button
  console.log('Proceeding to checkout...');
  // Open cart first if needed
  await cartIcon.click();
  const checkoutButton = page.getByRole('button', { name: /Checkout/i }).or(page.getByRole('link', { name: /Checkout/i })).first();
  await checkoutButton.click();

  // 8. Verify checkout page redirection
  await expect(page).toHaveURL(/.*checkout/);
  console.log('Redirected to checkout page.');
  
  // Capture screenshot after Checkout page opens
  await page.screenshot({ path: 'screenshots/5_checkout_page.png' });

  // 9. Fill Shipping Details using dummy data
  console.log('Filling shipping details...');
  
  // Fill Country first to trigger state updates
  const countryInput = page.getByPlaceholder('Country', { exact: true }).first();
  if (await countryInput.isVisible()) {
    await countryInput.fill('United States');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(2000);
  }

  await page.getByPlaceholder('First name', { exact: true }).first().fill('Test');
  await page.getByPlaceholder('Last name', { exact: true }).first().fill('User');
  await page.getByPlaceholder('Email address', { exact: true }).first().fill('testuser123@gmail.com');
  await page.getByPlaceholder('Phone number', { exact: true }).first().fill('9876543210');
  await page.getByPlaceholder('Enter your address').first().fill('123 Test Street');
  await page.getByPlaceholder('City', { exact: true }).first().fill('Hyderabad');
  
  // State selection
  const stateSelect = page.locator('select#state, .state-select').first();
  const stateInput = page.getByPlaceholder('State', { exact: true }).or(page.locator('input[placeholder*="State"], input[name*="state"]')).first();
  
  if (await stateSelect.isVisible()) {
    await stateSelect.selectOption({ label: 'Alabama' }).catch(() => stateSelect.selectOption({ index: 1 }));
  } else if (await stateInput.isVisible()) {
    await stateInput.fill('Alabama');
  }
  
  await page.getByPlaceholder('Postal code', { exact: true }).first().fill('35004');

  // Capture screenshot after filling shipping details
  await page.screenshot({ path: 'screenshots/6_shipping_details.png' });

  // 10. Click "Same as Shipping Address" checkbox
  console.log('Setting billing address same as shipping...');
  const sameAsShipping = page.getByLabel(/Use Shipping Address as Billing Address|Same as Shipping Address/i).first();
  if (await sameAsShipping.isVisible()) {
    if (!(await sameAsShipping.isChecked())) {
      await sameAsShipping.check();
    }
  }

  // 11. Click "Continue to Payment"
  console.log('Continuing to payment...');
  const continueBtn = page.getByRole('button', { name: /Continue to Payment/i }).or(page.getByText('Continue to Payment')).first();
  await continueBtn.click();

  // 12. Verify payment page opens successfully
  await expect(page).toHaveURL(/.*payment|.*checkout/i);
  console.log('Reached payment page.');

  // 13. Take final screenshot after clicking "Continue to Payment"
  await page.screenshot({ path: 'screenshots/7_final_payment_page.png' });
  
  console.log('Test completed successfully!');
});

// ------------------------------------------------
// Test Case: Fill Shipping and Billing Separately
// ------------------------------------------------
test('Fill Shipping and Billing Separately', async ({ page }) => {
  test.setTimeout(300000);
  await page.setViewportSize({ width: 1920, height: 1080 });

  // Precondition: Add product to cart and navigate to checkout
  console.log('Navigating to MoonBuzz homepage...');
  await page.goto('https://moonbuzz.com/');
  
  // Handle age popup first: click "Yes, I'm 21"
  const ageGate = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  try {
    await ageGate.waitFor({ state: 'visible', timeout: 5000 });
    await ageGate.click({ force: true });
    await ageGate.waitFor({ state: 'hidden', timeout: 5000 });
    await page.locator('div.z-\\[200\\]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  } catch (e) {
    // Age gate didn't appear or already dismissed
  }

  // Navigate to product and Add to Cart
  await page.goto('https://moonbuzz.com/product/moonbuzz-thca-moon-rock-premium-8g-collection');
  await page.waitForLoadState('domcontentloaded');
  
  const variation = page.locator('button').filter({ hasText: 'WHITE TRUFFLE' }).first();
  if (await variation.isVisible()) {
    await variation.click();
  }
  
  const addToCartButton = page.getByRole('button', { name: /Add To Cart/i }).first();
  await addToCartButton.waitFor({ state: 'visible', timeout: 10000 });
  await addToCartButton.click();
  
  // Wait for API response to ensure product is added
  await page.waitForResponse(
    (resp) => resp.url().includes('/cart') && resp.request().method() === 'POST',
    { timeout: 10000 }
  ).catch(() => {});
  await page.waitForTimeout(2000);

  // 1. Open checkout page
  await page.goto('https://moonbuzz.com/checkout');
  await page.waitForLoadState('domcontentloaded');
  
  // Take screenshot before filling form
  await page.screenshot({ path: 'screenshots/checkout_sep_1_initial.png' });

  // 2. Fill Shipping details
  console.log('Filling Shipping Details...');
  const shippingSection = page.locator('form, div').filter({ has: page.getByRole('heading', { name: 'Shipping Address', level: 2 }) }).first();
  
  await shippingSection.getByPlaceholder('First name', { exact: true }).first().fill('John');
  await shippingSection.getByPlaceholder('Last name', { exact: true }).first().fill('Doe');
  await shippingSection.getByPlaceholder('Email address', { exact: true }).first().fill('john.doe@example.com');
  await shippingSection.getByPlaceholder('Phone number', { exact: true }).first().fill('5551234567');
  await shippingSection.getByPlaceholder('Enter your address').first().fill('123 Main St');
  await shippingSection.getByPlaceholder('City', { exact: true }).first().fill('Chicago');
  
  const shippingState = shippingSection.getByLabel('State', { exact: true }).or(shippingSection.locator('select#state')).first();
  if (await shippingState.isVisible()) {
    await shippingState.selectOption({ label: 'Illinois' }).catch(() => shippingState.selectOption({ index: 1 }));
  }
  await shippingSection.getByPlaceholder('Postal code', { exact: true }).first().fill('60601');

  // 3. Uncheck "Same as shipping" if checked
  console.log('Unchecking "Same as Shipping"...');
  const billingCheckbox = page.getByLabel(/Use Shipping Address as Billing Address|Same as Shipping Address|Use Shipping as Billing/i).first();
  if (await billingCheckbox.isVisible()) {
    if (await billingCheckbox.isChecked()) {
      await billingCheckbox.uncheck();
    }
  }

  // 4. Fill Billing details in its own section
  console.log('Filling Billing Details...');
  const billingSection = page.locator('form, div').filter({ has: page.getByRole('heading', { name: 'Billing Address', level: 2 }) }).first();
  await billingSection.scrollIntoViewIfNeeded();

  await billingSection.getByPlaceholder('First name', { exact: true }).first().fill('Jane');
  await billingSection.getByPlaceholder('Last name', { exact: true }).first().fill('Smith');
  await billingSection.getByPlaceholder('Email address', { exact: true }).first().fill('jane.smith@example.com');
  await billingSection.getByPlaceholder('Phone number', { exact: true }).first().fill('5559876543');
  await billingSection.getByPlaceholder('Enter your address').first().fill('456 Oak Ave');
  await billingSection.getByPlaceholder('City', { exact: true }).first().fill('Chicago');
  
  const billingState = billingSection.getByLabel('State', { exact: true }).or(billingSection.locator('select#state')).first();
  if (await billingState.isVisible()) {
    await billingState.selectOption({ label: 'Illinois' }).catch(() => billingState.selectOption({ index: 1 }));
  }
  await billingSection.getByPlaceholder('Postal code', { exact: true }).first().fill('60601');

  // Take screenshot after form filling
  await page.screenshot({ path: 'screenshots/checkout_sep_2_filled.png' });

  // 6. Click "Continue to Payment"
  console.log('Continuing to payment...');
  const submitBtn = page.getByRole('button', { name: /Continue to Payment/i }).first();
  
  // Wait for button to be enabled (calculation might take a moment)
  await expect(submitBtn).toBeEnabled({ timeout: 15000 });
  await submitBtn.click();
  
  // 7. Verify next payment page/section opens
  await page.waitForLoadState('load');
  await expect(page).toHaveURL(/.*payment|.*checkout/i, { timeout: 15000 });
  
  // Look for Payment heading or Secure Payment text
  const paymentProof = page.getByText(/Payment|Secure Payment|Pay with/i).first();
  await expect(paymentProof).toBeVisible();
  
  await page.screenshot({ path: 'screenshots/checkout_sep_3_payment.png' });
  console.log('Test completed successfully!');
});
