// ============================================================================
// MyConstructionManager - UI Tests for GA Features
// ============================================================================
// These tests verify that all UI components render correctly and are functional.
// Run with: npx playwright test
// ============================================================================

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:8000';

describe('MyConstructionManager UI Tests', () => {
  test.describe('Home Page', () => {
    test('should load homepage without errors', async ({ page }) => {
      await page.goto(BASE_URL);
      await expect(page).toHaveTitle(/MyConstructionManager/);
    });

    test('should have navigation menu', async ({ page }) => {
      await page.goto(BASE_URL);
      await expect(page.locator('nav')).toBeVisible();
    });
  });

  test.describe('GST Invoice Generation (US-1.1)', () => {
    test('should render GST invoice form', async ({ page }) => {
      await page.goto(`${BASE_URL}/invoice`);
      await expect(page.getByRole('heading', { name: 'GST Invoice Generation' })).toBeVisible();
    });

    test('should have GSTIN input fields', async ({ page }) => {
      await page.goto(`${BASE_URL}/invoice`);
      await expect(page.getByLabel('Client GSTIN')).toBeVisible();
      await expect(page.getByLabel('Vendor GSTIN')).toBeVisible();
    });

    test('should have GST rate dropdown', async ({ page }) => {
      await page.goto(`${BASE_URL}/invoice`);
      await expect(page.getByLabel('GST Rate (%)')).toBeVisible();
    });
  });

  test.describe('Mobile SDR Form (US-2.1)', () => {
    test('should render SDR form', async ({ page }) => {
      await page.goto(`${BASE_URL}/sdr`);
      await expect(page.getByRole('heading', { name: 'Site Daily Report (SDR)' })).toBeVisible();
    });

    test('should have language toggle', async ({ page }) => {
      await page.goto(`${BASE_URL}/sdr`);
      await expect(page.getByText('English')).toBeVisible();
      await expect(page.getByText('हिंदी')).toBeVisible();
    });

    test('should have photo upload option', async ({ page }) => {
      await page.goto(`${BASE_URL}/sdr`);
      await expect(page.getByText('Photos')).toBeVisible();
    });
  });

  test.describe('Crew Attendance (US-3.1)', () => {
    test('should render crew attendance form', async ({ page }) => {
      await page.goto(`${BASE_URL}/attendance`);
      await expect(page.getByRole('heading', { name: 'Shared-Phone Crew Attendance' })).toBeVisible();
    });

    test('should have check-in/check-out buttons', async ({ page }) => {
      await page.goto(`${BASE_URL}/attendance`);
      await expect(page.getByRole('button', { name: 'Check In' })).toBeVisible();
    });

    test('should have supervisor attestation', async ({ page }) => {
      await page.goto(`${BASE_URL}/attendance`);
      await expect(page.getByLabel('Supervisor OTP/PIN')).toBeVisible();
    });
  });

  test.describe('UPI Payments (US-6.3)', () => {
    test('should render UPI payment form', async ({ page }) => {
      await page.goto(`${BASE_URL}/payments`);
      await expect(page.getByRole('heading', { name: 'UPI Payment Links / QR' })).toBeVisible();
    });

    test('should have UPI payment link generation', async ({ page }) => {
      await page.goto(`${BASE_URL}/payments`);
      await expect(page.getByLabel('Invoice ID')).toBeVisible();
      await expect(page.getByLabel('Amount (₹)')).toBeVisible();
    });
  });

  test.describe('Project Dashboard (US-8.1)', () => {
    test('should render dashboard', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`);
      await expect(page.getByRole('heading', { name: 'Project Dashboard' })).toBeVisible();
    });

    test('should show dashboard metrics', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`);
      await expect(page.getByText('Active SDRs')).toBeVisible();
      await expect(page.getByText('Pending Invoices')).toBeVisible();
    });
  });

  test.describe('Role-Based Access (US-8.2)', () => {
    test('should render role management UI', async ({ page }) => {
      await page.goto(`${BASE_URL}/roles`);
      await expect(page.getByRole('heading', { name: 'Role-Based Access Control' })).toBeVisible();
    });
  });