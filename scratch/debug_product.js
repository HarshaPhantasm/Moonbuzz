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

  const buttonsCount = await page.locator('button').count();
  console.log('Total buttons:', buttonsCount);

  const pinkZluhsie = page.locator('button').filter({ hasText: /PINK ZLUSHIE/i });
  console.log('Pink Zluhsie button count:', await pinkZluhsie.count());
  if (await pinkZluhsie.count() > 0) {
      console.log('Pink Zluhsie button text:', await pinkZluhsie.first().innerText());
      console.log('Pink Zluhsie button isVisible:', await pinkZluhsie.first().isVisible());
  }

  await browser.close();
})();
