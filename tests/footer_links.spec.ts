import { test, expect } from '@playwright/test';

// Enforce video recording and desktop viewport for all tests
test.use({ video: 'on', viewport: { width: 1920, height: 1080 } });

// Reusable helper to handle the age gate popup
async function handleAgeGate(page: any) {
  const ageGate = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  try {
    await ageGate.waitFor({ state: 'visible', timeout: 5000 });
    await ageGate.click({ force: true });
    await ageGate.waitFor({ state: 'hidden', timeout: 5000 });
    await page.waitForTimeout(1000); // Wait for transition
  } catch (e) {
    // Age gate didn't appear or already dismissed
  }
}

// ------------------------------------------------
// 1. Open Abogut Us Page
// ------------------------------------------------
test('Open About Us Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Click hamburger menu if it's visible (mobile view)
  const hamburger = page.locator('button').first();
  if (await hamburger.isVisible()) {
    await hamburger.click({ force: true });
  }

  // Click "About"
  const aboutLink = page.getByRole('link', { name: 'About', exact: true }).first();
  await aboutLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*about-us/);
  await expect(page.locator('body')).toContainText(/About/i);

  await page.screenshot({ path: 'screenshots/footer_1_about.png' });
});

// ------------------------------------------------
// 2. Open FDA Disclaimer Page
// ------------------------------------------------
test('Open FDA Disclaimer Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click FDA Disclaimer
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const fdaLink = footer.getByRole('link', { name: 'FDA Disclaimer', exact: true }).first();
  await fdaLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*fda-disclaimer/);
  await expect(page.locator('body')).toContainText(/FDA/i);

  await page.screenshot({ path: 'screenshots/footer_2_fda_disclaimer.png' });
});

// ------------------------------------------------
// 3. Open Privacy Policy Page
// ------------------------------------------------
test('Open Privacy Policy Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Privacy Policy
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const privacyLink = footer.getByRole('link', { name: 'Privacy Policy', exact: true }).first();
  await privacyLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*privacy-policy/);
  await expect(page.locator('body')).toContainText(/Privacy Policy/i);

  await page.screenshot({ path: 'screenshots/footer_3_privacy_policy.png' });
});

// ------------------------------------------------
// 4. Open Refund Policy Page
// ------------------------------------------------
test('Open Refund Policy Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Refund Policy
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const refundLink = footer.getByRole('link', { name: 'Refund Policy', exact: true }).first();
  await refundLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*refund-policy/);
  await expect(page.locator('body')).toContainText(/Refund Policy/i);

  await page.screenshot({ path: 'screenshots/footer_4_refund_policy.png' });
});

// ------------------------------------------------
// 5. Open Shipping Policy Page
// ------------------------------------------------
test('Open Shipping Policy Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Shipping Policy
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const shippingLink = footer.getByRole('link', { name: 'Shipping Policy', exact: true }).first();
  await shippingLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*shipping-policy/);
  await expect(page.locator('body')).toContainText(/Shipping Policy/i);

  await page.screenshot({ path: 'screenshots/footer_5_shipping_policy.png' });
});

// ------------------------------------------------
// 6. Open Terms of Service Page
// ------------------------------------------------
test('Open Terms of Service Page', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Terms of Service
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const termsLink = footer.getByRole('link', { name: 'Terms of Service', exact: true }).first();
  await termsLink.click({ force: true });
  await page.waitForLoadState('domcontentloaded');

  // Verify URL and content
  await expect(page).toHaveURL(/.*terms-service/);
  await expect(page.locator('body')).toContainText(/Terms of Service/i);

  await page.screenshot({ path: 'screenshots/footer_6_terms_of_service.png' });
});

// ------------------------------------------------
// 7. Open Wholesale External Page
// ------------------------------------------------
test('Open Wholesale External Page', async ({ page, context }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Wholesale
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const wholesaleLink = footer.getByRole('link', { name: 'Wholesale', exact: true }).first();
  
  // Handle new tab opening
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    wholesaleLink.click({ force: true })
  ]);
  await newPage.waitForLoadState('domcontentloaded');

  // Verify URL in new tab
  await expect(newPage).toHaveURL(/.*smokevana\.com\/register/);

  await newPage.screenshot({ path: 'screenshots/footer_7_wholesale.png' });
});

// ------------------------------------------------
// 8. Open Instagram
// ------------------------------------------------
test('Open Instagram', async ({ page, context }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to footer and click Instagram
  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  const instaLink = footer.locator('a[href*="instagram"]').first();
  
  // Handle new tab opening
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    instaLink.evaluate((el: HTMLElement) => el.click())
  ]);
  await newPage.waitForLoadState('domcontentloaded');

  // Verify URL in new tab
  await expect(newPage).toHaveURL(/.*instagram\.com\/moonbuzzofficial/);

  await newPage.screenshot({ path: 'screenshots/footer_8_instagram.png' });
});

// ------------------------------------------------
// 9. Verify Footer Contact Info
// ------------------------------------------------
test('Verify Footer Contact Info', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

  // Verify address, email, phone
  await expect(page.locator('body')).toContainText('1715');
  await expect(page.locator('body')).toContainText('Terry Drive');
  await expect(page.locator('body')).toContainText('info@moonbuzz.com');
  await expect(page.locator('body')).toContainText('(877) 344-2040');
  
  // Verify payment image visible
  const paymentImg = page.locator('footer img').last();
  await expect(paymentImg).toBeVisible();

  await page.screenshot({ path: 'screenshots/footer_9_contact_info.png' });
});

// ------------------------------------------------
// 10. Verify Footer Disclaimers
// ------------------------------------------------
test('Verify Footer Disclaimers', async ({ page }) => {
  await page.goto('https://moonbuzz.com/');
  await handleAgeGate(page);

  // Scroll to bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

  // Verify notices
  await expect(page.locator('body')).toContainText('FDA NOTICE');
  await expect(page.locator('body')).toContainText('THC');
  await expect(page.locator('body')).toContainText('AMANITA MUSCARIA');
  await expect(page.locator('body')).toContainText('THCA');
  
  // Verify copyright
  await expect(page.locator('body')).toContainText('2026 moonbuzz');

  await page.screenshot({ path: 'screenshots/footer_10_disclaimers.png' });
});
