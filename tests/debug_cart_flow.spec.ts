import { test, expect } from '@playwright/test';

test.use({ video: 'on', viewport: { width: 1920, height: 1080 } });

test('Debug: establish session then add to cart', async ({ page }) => {
  // THEORY: The site needs a guest session established first.
  // Step 1: Visit homepage to establish cookies/session
  console.log('=== Step 1: Visit homepage to establish session ===');
  await page.goto('https://moonbuzz.com/');
  
  // Handle age gate on homepage
  const ageButton = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  try {
    await ageButton.waitFor({ state: 'visible', timeout: 5000 });
    await ageButton.click({ force: true });
    await ageButton.waitFor({ state: 'hidden', timeout: 5000 });
    await page.waitForTimeout(1000);
    console.log('Age gate dismissed on homepage');
  } catch (e) {
    console.log('No age gate on homepage');
  }
  
  await page.waitForLoadState('networkidle');
  
  // Check localStorage for guest session
  const localStorage = await page.evaluate(() => {
    const items: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)!;
      items[key] = window.localStorage.getItem(key)!.substring(0, 200);
    }
    return items;
  });
  console.log('localStorage keys:', Object.keys(localStorage));
  for (const [key, val] of Object.entries(localStorage)) {
    if (key.toLowerCase().includes('session') || key.toLowerCase().includes('guest') || key.toLowerCase().includes('cart') || key.toLowerCase().includes('token')) {
      console.log(`  ${key}: ${val}`);
    }
  }
  
  // Check cookies
  const cookies = await page.context().cookies();
  console.log('Cookies:', cookies.map(c => `${c.name}=${c.value.substring(0, 50)}`));
  
  // Step 2: Navigate to product page
  console.log('\n=== Step 2: Navigate to product page ===');
  await page.goto('https://moonbuzz.com/product/moonbuzz-thca-moon-rock-premium-8g-collection');
  await page.waitForLoadState('networkidle');
  
  // Check localStorage again
  const localStorage2 = await page.evaluate(() => {
    const items: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)!;
      items[key] = window.localStorage.getItem(key)!.substring(0, 200);
    }
    return items;
  });
  console.log('localStorage after product page:', Object.keys(localStorage2));
  for (const [key, val] of Object.entries(localStorage2)) {
    if (key.toLowerCase().includes('session') || key.toLowerCase().includes('guest') || key.toLowerCase().includes('cart') || key.toLowerCase().includes('token')) {
      console.log(`  ${key}: ${val}`);
    }
  }
  
  // Step 3: Select variation
  console.log('\n=== Step 3: Select variation ===');
  const variation = page.locator('button').filter({ hasText: 'WHITE TRUFFLE' }).first();
  if (await variation.isVisible()) {
    await variation.click();
    await page.waitForTimeout(1000);
    console.log('Selected WHITE TRUFFLE');
  }
  
  // Step 4: Click Add to Cart and monitor ALL network
  console.log('\n=== Step 4: Add to cart ===');
  const cartResponses: string[] = [];
  page.on('response', res => {
    if (res.url().includes('cart') || res.url().includes('add')) {
      cartResponses.push(`${res.status()} ${res.request().method()} ${res.url()}`);
    }
  });
  
  await page.getByRole('button', { name: /Add To Cart/i }).first().click();
  await page.waitForTimeout(5000); // Wait longer for retries
  
  console.log('All cart API responses:');
  for (const r of cartResponses) {
    console.log(`  ${r}`);
  }
  
  // Check localStorage after add
  const localStorage3 = await page.evaluate(() => {
    const items: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)!;
      items[key] = window.localStorage.getItem(key)!.substring(0, 200);
    }
    return items;
  });
  for (const [key, val] of Object.entries(localStorage3)) {
    if (key.toLowerCase().includes('session') || key.toLowerCase().includes('guest') || key.toLowerCase().includes('cart') || key.toLowerCase().includes('token')) {
      console.log(`  localStorage ${key}: ${val}`);
    }
  }
  
  // Step 5: Try adding AGAIN now that session should be established
  console.log('\n=== Step 5: Try adding again (retry) ===');
  cartResponses.length = 0;
  await page.getByRole('button', { name: /Add To Cart/i }).first().click();
  await page.waitForTimeout(5000);
  
  console.log('Retry cart API responses:');
  for (const r of cartResponses) {
    console.log(`  ${r}`);
  }
  
  // Step 6: Navigate to cart
  console.log('\n=== Step 6: Navigate to cart ===');
  await page.goto('https://moonbuzz.com/cart');
  try {
    const ageBtn2 = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
    await ageBtn2.waitFor({ state: 'visible', timeout: 3000 });
    await ageBtn2.click({ force: true });
    await ageBtn2.waitFor({ state: 'hidden', timeout: 3000 });
  } catch (e) {}
  
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(5000);
  
  console.log('Final URL:', page.url());
  if (page.url().includes('/cart')) {
    console.log('SUCCESS: On cart page!');
    const rows = await page.locator('tbody tr').count();
    console.log(`Cart rows: ${rows}`);
  } else {
    console.log('FAIL: Redirected. Cart empty.');
  }
  
  await page.screenshot({ path: 'screenshots/debug_session_cart.png' });
});
