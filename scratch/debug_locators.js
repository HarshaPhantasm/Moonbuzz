const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://moonbuzz.com/');
  
  // Handle age gate
  let ageBtnText = 'NOT FOUND';
  const ageButton = page.getByRole('button', { name: /Yes/i });
  if (await ageButton.isVisible()) {
    ageBtnText = await ageButton.innerText();
    await ageButton.click();
    await page.waitForTimeout(2000);
  }

  const logo = page.getByRole('img', { name: /logo/i }).first();
  const logoAlt = await logo.getAttribute('alt');
  
  const videoExists = await page.locator('video[src="https://media.phantasm.site/wp-content/uploads/2025/11/moon-buzz-herosection-thcp_01-1.mp4"]').count();

  const categoryGrid = await page.locator('.absolute.inset-0.grid.grid-cols-4.gap-0').count();
  
  console.log('--- RESULTS ---');
  console.log('Age Button Text:', ageBtnText);
  console.log('Logo Alt:', logoAlt);
  console.log('Specific Video Exists:', videoExists > 0);
  console.log('Category Grid Exists:', categoryGrid > 0);

  await browser.close();
})();
