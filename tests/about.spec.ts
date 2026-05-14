import { test, expect } from '@playwright/test';

test('About Page Validation', async ({ page }, testInfo) => {
  // 1. Open About page
  await test.step('Open About page', async () => {
    console.log('Navigating to About Us page...');
    
    // Navigate to the About Us page and wait for DOM content to load
    await page.goto('/about-us', { waitUntil: 'domcontentloaded' });
    
    // Handle age gate (if visible)
    const ageGateButton = page.getByRole('button', { name: /Yes.*21+/i }).or(page.locator('button:has-text("21+")'));
    await ageGateButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {}); // Wait for the button to be visible, if it exists
    if (await ageGateButton.isVisible()) {
      await ageGateButton.click();  // Click the button if it's visible
      await page.waitForLoadState('networkidle'); // Wait for the page to settle
    }
    
    // Verify the page URL contains "about"
    await expect(page).toHaveURL(/.*about/);
    console.log('About page loaded.');
  });

  // 2. Scroll through page
  await test.step('Scroll through page', async () => {
    console.log('Scrolling through the page...');
    
    // Simulate scrolling through the page 5 times
    await page.evaluate(async () => {
      for (let i = 0; i < 5; i++) {
        window.scrollBy(0, 800); // Scroll by 800px vertically
        await new Promise(r => setTimeout(r, 500)); // Wait for 500ms after each scroll
      }
    });
  });

  // 3. Verify “Why Choose Us” cards
  await test.step('Verify "Why Choose Us" cards', async () => {
    console.log('Verifying "Why Choose Us" section...');
    
    // Locate and verify the "Why Choose Us" section header
    const sectionHeader = page.getByRole('heading', { name: /Why Choose Us/i });
    await expect(sectionHeader).toBeVisible();
    
    // Locate the individual cards by alt text and verify they are visible
    const visionCard = page.locator('img[alt="vision"]');
    const missionCard = page.locator('img[alt="mission"]');
    const storyCard = page.locator('img[alt="our story"]');
    
    await expect(visionCard).toBeVisible();
    await expect(missionCard).toBeVisible();
    await expect(storyCard).toBeVisible();
    console.log('"Why Choose Us" cards verified.');
  });

  // 4. Verify “What Sets Us Apart” cards
  await test.step('Verify "What Sets Us Apart" cards', async () => {
    console.log('Verifying "What Sets Us Apart" section...');
    
    // Locate and verify the "What Sets Us Apart" section header
    const sectionHeader = page.getByRole('heading', { name: /What Sets Us Apart/i });
    await expect(sectionHeader).toBeVisible();
    
    // Locate the individual cards by alt text and verify they are visible
    const premiumCard = page.locator('img[alt="Premium Strain Lineup"]');
    const vibeCard = page.locator('img[alt="Vibe-First Approach"]');
    const wellnessCard = page.locator('img[alt="Innovative Wellness Solutions"]');
    
    await expect(premiumCard).toBeVisible();
    await expect(vibeCard).toBeVisible();
    await expect(wellnessCard).toBeVisible();
    console.log('"What Sets Us Apart" cards verified.');
  });

  // 5. Validate all cards visibility
  await test.step('Validate all cards visibility', async () => {
    // Collect all the cards and verify that each one is visible
    const allCards = page.locator('img[alt="vision"], img[alt="mission"], img[alt="our story"], img[alt="Premium Strain Lineup"], img[alt="Vibe-First Approach"], img[alt="Innovative Wellness Solutions"]');
    const count = await allCards.count();
    console.log(`Validating visibility for ${count} cards...`);
    
    // Loop through each card and verify visibility
    for (let i = 0; i < count; i++) {
      await expect(allCards.nth(i)).toBeVisible();
    }
  });

  // 6. Validate icons/images
  await test.step('Validate icons/images', async () => {
    console.log('Validating additional images...');
    
    // Locate and verify the logo and illustration images
    const logo = page.getByAltText(/logo/i).first();
    const illustration = page.locator('img[alt*="illustration"], img[alt="moonbuzz"]').first();
    
    await expect(logo).toBeVisible();
    if (await illustration.isVisible()) {
      await expect(illustration).toBeVisible();
    }
  });

  // 7. Capture full-page screenshot
  await test.step('Capture full-page screenshot', async () => {
    // Capture and attach a screenshot of the full page
    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach('about-page-full', {
      body: screenshot,
      contentType: 'image/png',
    });
    console.log('Full-page screenshot captured.');
  });
});