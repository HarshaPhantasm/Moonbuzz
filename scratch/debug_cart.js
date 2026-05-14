const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://moonbuzz.com/product/moonbuzz-thc-a-exotic-blend-gummies-1200-mg-1ct');
  
  // Handle age gate
  const ageGateButton = page.getByRole('button', { name: /Yes.*21+/i }).or(page.locator('button:has-text("21+")'));
  await ageGateButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  if (await ageGateButton.isVisible()) {
    await ageGateButton.click();
    await page.waitForLoadState('networkidle');
  }

  const getBtnInfo = async () => {
      return await page.evaluate(() => {
          const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toLowerCase().includes('add to cart') && b.offsetWidth > 0);
          return btn ? { text: btn.innerText, classes: btn.className } : null;
      });
  };

  console.log('Initial:', JSON.stringify(await getBtnInfo(), null, 2));

  const flavors = page.locator('button').filter({ hasText: /PINK ZLUSHIE|WILD BLUEBERRY|SOUR GREEN APPLE/i });
  const count = await flavors.count();
  for (let i = 0; i < count; i++) {
      console.log(`Clicking flavor ${i}...`);
      await flavors.nth(i).click();
      await page.waitForTimeout(1000);
      console.log(`After flavor ${i}:`, JSON.stringify(await getBtnInfo(), null, 2));
  }

  await browser.close();
})();
