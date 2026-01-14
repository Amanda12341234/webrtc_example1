import { test, expect } from '@playwright/test';

test.describe('Admin Login Redirection', () => {
  test('should redirect ADMIN to /admin after successful login', async ({ page }) => {
    await page.goto('http://localhost:5173/login'); // Navigate to the login page

    // Fill in the login form (using mock credentials from AuthContext)
    await page.fill('input#username', 'admin');
    await page.fill('input#password', 'admin_password');

    // Click the login button
    await page.click('button[type="submit"]');

    // Expect to be redirected to the /admin page
    await page.waitForURL('http://localhost:5173/admin');
    expect(page.url()).toBe('http://localhost:5173/admin');

    // Optionally, check for content specific to the Admin dashboard
    await expect(page.locator('h1')).toHaveText('Admin Dashboard');
  });

  test('should redirect unauthenticated user to /login', async ({ page }) => {
    await page.goto('http://localhost:5173/admin'); // Try to access admin page directly
    await page.waitForURL('http://localhost:5173/login');
    expect(page.url()).toBe('http://localhost:5173/login');
  });

  test('should redirect TECHNICIAN to /technician after successful login', async ({ page }) => {
    await page.goto('http://localhost:5173/login'); // Navigate to the login page

    // Fill in the login form (using mock credentials from AuthContext)
    await page.fill('input#username', 'technician');
    await page.fill('input#password', 'tech_password');

    // Click the login button
    await page.click('button[type="submit"]');

    // Expect to be redirected to the /technician page
    await page.waitForURL('http://localhost:5173/technician');
    expect(page.url()).toBe('http://localhost:5173/technician');

    // Optionally, check for content specific to the Technician PWA
    await expect(page.locator('h1')).toHaveText('Technician PWA');
  });
});