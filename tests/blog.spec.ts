import { test, expect } from '@playwright/test';

test('Blog Page Validation', async ({ page }) => {
  test.setTimeout(120000); // Increase timeout for the loop to avoid premature timeouts due to multiple blog posts

  // 1. Open Blog page
  await test.step('Open Blog page', async () => {
    console.log('Navigating to Blog page...');
    await page.goto('/blog'); // Navigate to the Blog page

    // Handle age gate robustly (if it appears)
    const ageGateButton = page.getByRole('button', { name: /Yes.*21+/i });
    await ageGateButton.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {}); // Wait for the age gate button to appear
    if (await ageGateButton.isVisible()) {
      await ageGateButton.click(); // Click to confirm age if the button appears
      await page.waitForLoadState('networkidle'); // Wait for page to settle after clicking
    }
    
    // Verify that the Blog page URL is correct
    await expect(page).toHaveURL(/.*blog/);

    // Take a screenshot of the Blog page after it loads
    await page.screenshot({ path: 'test-results/screenshots/blog-page-load.png', fullPage: true });
  });

  // 2. Click every blog card/Read More and validate
  await test.step('Validate all blog posts', async () => {
    console.log('Identifying blog links...');
    
    // Find all "Read More" links
    const readMoreLinks = page.locator('a').filter({ hasText: /Read More/i });
    const count = await readMoreLinks.count(); // Get the number of "Read More" links
    console.log(`Found ${count} blog posts.`);

    // Iterate over each blog post link
    for (let i = 0; i < count; i++) {
      console.log(`Validating blog post ${i + 1}...`);

      // Re-locate the "Read More" links for every iteration to avoid stale references
      const currentLinks = page.locator('a').filter({ hasText: /Read More/i });
      const link = currentLinks.nth(i); // Get the specific link for the current blog post

      await link.scrollIntoViewIfNeeded(); // Scroll the link into view if needed

      // Wait for the page to load after clicking the link
      await Promise.all([
        page.waitForLoadState('load'),
        link.click() // Click on the "Read More" link
      ]);
      
      console.log(`Opened: ${page.url()}`); // Log the opened blog detail page URL

      // Handle age gate on detail page if it pops up
      const detailAgeGate = page.getByRole('button', { name: /Yes.*21+/i });
      try {
        await detailAgeGate.waitFor({ state: 'visible', timeout: 5000 });
        await detailAgeGate.click(); // Click if the age gate appears
        await page.waitForLoadState('networkidle'); // Wait for the page to settle
      } catch (e) {
        // Age gate didn't appear, proceed with validation
      }

      // Verify the presence of blog title and content on the detail page
      const blogTitle = page.locator('h1, h2, h3').first(); // Locate the blog title
      await expect(blogTitle).toBeVisible({ timeout: 15000 }); // Ensure the title is visible
      const blogContent = page.locator('article, .blog-content, p').first(); // Locate the blog content
      await expect(blogContent).toBeVisible(); // Ensure the content is visible

      console.log('Capturing screenshot for blog detail...');
      // Take a screenshot of the blog detail page
      await page.screenshot({
        path: `test-results/screenshots/blog-detail-${i + 1}.png`, // Save the screenshot with a unique name for each blog post
        fullPage: true
      });

      // Navigate back to the blog list page
      console.log('Navigating back to blog list...');
      await page.goBack();
      await page.waitForLoadState('load'); // Wait for the page to load back to the blog list

      // Re-handle age gate on blog list if it pops up again
      const listAgeGate = page.getByRole('button', { name: /Yes.*21+/i });
      if (await listAgeGate.isVisible()) {
        await listAgeGate.click(); // Click to confirm age if the age gate reappears
        await page.waitForLoadState('networkidle'); // Wait for the page to settle
      }
    }
  });
});