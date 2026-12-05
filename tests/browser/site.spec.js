import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('filters, reset, pagination and empty state',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.locator('.mission-card')).toHaveCount(6);await expect(page.locator('#result-count')).toContainText('24 missions');
 await page.getByRole('button',{name:'Show more missions'}).click();await expect(page.locator('.mission-card')).toHaveCount(12);
 await page.getByRole('combobox',{name:'Your skill',exact:true}).selectOption('Translation');await expect(page.locator('.mission-card')).toHaveCount(4);
 await page.getByLabel('Search missions',{exact:true}).fill('Spanish');await expect(page.locator('.mission-card')).toHaveCount(1);
 await page.getByRole('button',{name:'Clear filters'}).click();await expect(page.locator('.mission-card')).toHaveCount(6);
 await page.getByLabel('Availability').selectOption('In person');await expect(page.locator('#empty')).toHaveText('No missions match your search or filters. Try changing your search or clearing the filters.');
 await page.getByRole('button',{name:'Clear filters'}).click();await expect(page.locator('#contribution-count')).toHaveText('0');await expect(page.locator('#partner-count')).toHaveText('0');
 expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
test('an empty mission feed shows the beginner-task fallback', async ({ page }) => {
  await page.route('**/data/missions.json', route => route.fulfill({ json: [] }));
  await page.goto('/');
  await expect(page.locator('#result-count')).toHaveText(/0 missions match/);
  await expect(page.locator('#empty')).toBeVisible();
  await expect(page.locator('#empty')).toHaveText('There are no missions available right now. Browse beginner tasks on GitHub below.');
  await expect(page.getByRole('link', { name: 'Browse all beginner tasks on GitHub' })).toBeVisible();
  await expect(page.locator('.mission-card')).toHaveCount(0);
});
test('WCAG automated accessibility scan',async({page})=>{await page.goto('/');await expect(page.locator('.mission-card')).toHaveCount(6);expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);});
test('keyboard skip link, safe search and load error fallback',async({page})=>{
 await page.goto('/');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();
 await page.getByLabel('Search missions',{exact:true}).fill('<img src=x onerror=alert(1)>');await expect(page.locator('#empty')).toHaveText('No missions match your search or filters. Try changing your search or clearing the filters.');expect(await page.locator('#mission-grid img').count()).toBe(0);
 await page.route('**/data/missions.json',route=>route.abort());await page.reload();await expect(page.locator('#result-count')).toContainText('could not be loaded');await expect(page.locator('#empty a')).toHaveAttribute('href',/github.com/);
});
test('JavaScript-free fallback',async({browser})=>{const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:4173');await expect(page.getByRole('link',{name:'browse all beginner tasks on GitHub'})).toBeVisible();await context.close();});
