import { test, expect } from '@playwright/test';

test('Debug Header', async ({ page }) => {
  await page.goto('https://moonbuzz.com/product/moonbuzz-thca-moon-rock-premium-8g-collection');
  const ageGate = page.getByRole('button', { name: /Yes.*21/i }).or(page.getByText('21+')).first();
  if (await ageGate.isVisible()) await ageGate.click();
  
  await page.goto('https://moonbuzz.com/cart');
  if (await ageGate.isVisible()) await ageGate.click();
  await page.waitForLoadState('load');
  console.log('Cart URL:', page.url());
  const body = await page.innerText('body');
  console.log('Cart Body Text Snippet:', body.substring(0, 1000));
  
  if (body.toLowerCase().includes('empty')) {
    console.log('Cart is EMPTY');
  } else {
    console.log('Cart is NOT empty');
  }
});
