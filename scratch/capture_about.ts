import { chromium } from 'playwright';
import fs from 'fs';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://moonbuzz.com/about-us');
  
  // Handle age gate
  const ageGateButton = page.getByRole('button', { name: /Yes.*21+/i });
  await ageGateButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  if (await ageGateButton.isVisible()) {
    await ageGateButton.click();
    await page.waitForLoadState('networkidle');
  }
  
  const content = await page.content();
  fs.writeFileSync('about_page_dom.html', content);
  await browser.close();
})();
