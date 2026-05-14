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

  const variations = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('div, span, button, select'))
      .filter(el => {
        const text = el.innerText.toLowerCase();
        return text.includes('flavor') || text.includes('strain') || text.includes('size');
      })
      .map(el => ({ 
        text: el.innerText.slice(0, 30), 
        tag: el.tagName, 
        classes: el.className,
        id: el.id
      }))
      .slice(0, 20);
  });
  console.log('---VARIATIONS---');
  console.log(JSON.stringify(variations, null, 2));
  console.log('---END---');

  await browser.close();
})();
