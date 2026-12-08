import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

if (existsSync('.env.local')) loadEnvFile('.env.local');

const USER_A_EMAIL = 'aruntest@yahoo.com';
const USER_A_PASSWORD = process.env.USER_A_PASSWORD;
const USER_B_EMAIL = 'arunprasadh.s@gmail.com';
const USER_B_PASSWORD = process.env.USER_B_PASSWORD;
const API_BASE_URL = 'https://api.eventhub.rahulshettyacademy.com/api/';
const APP_BASE_URL = 'https://eventhub.rahulshettyacademy.com';

test('denies User B access to a booking owned by User A', async ({ page, playwright }) => {
  test.skip(
    !USER_A_PASSWORD || !USER_B_PASSWORD,
    'Set USER_A_PASSWORD and USER_B_PASSWORD in the test runner environment.'
  );

  const userAApi = await playwright.request.newContext({ baseURL: API_BASE_URL });
  let bookingId;
  let authHeaders;

  try {
    const credentials = { email: USER_A_EMAIL, password: USER_A_PASSWORD };
    let loginResponse = await userAApi.post('auth/login', {
      data: credentials,
    });
    let loginBody = await loginResponse.json();

    if (
      loginResponse.status() === 400 &&
      loginBody.error === 'Invalid email or password'
    ) {
      const registrationResponse = await userAApi.post('auth/register', {
        data: credentials,
      });
      const registrationBody = await registrationResponse.json();
      expect(
        registrationResponse.status(),
        `User A registration failed: ${JSON.stringify(registrationBody)}`
      ).toBe(201);

      loginResponse = await userAApi.post('auth/login', {
        data: credentials,
      });
      loginBody = await loginResponse.json();
    }

    expect(
      loginResponse.status(),
      `User A API login failed: ${JSON.stringify(loginBody)}`
    ).toBe(200);
    expect(loginBody).toMatchObject({
      success: true,
      user: { email: USER_A_EMAIL },
    });
    expect(loginBody.token).toBeTruthy();

    authHeaders = { Authorization: `Bearer ${loginBody.token}` };
    const eventsResponse = await userAApi.get('events?limit=6', { headers: authHeaders });
    expect(eventsResponse.status()).toBe(200);

    const eventsBody = await eventsResponse.json();
    expect(eventsBody.success).toBe(true);
    expect(eventsBody.data).toBeInstanceOf(Array);
    const event = eventsBody.data.find(({ availableSeats }) => availableSeats > 0);
    expect(event).toBeDefined();

    const bookingResponse = await userAApi.post('bookings', {
      headers: authHeaders,
      data: {
        eventId: event.id,
        customerName: 'User A QA Test',
        customerEmail: USER_A_EMAIL,
        customerPhone: '+91-9876543210',
        quantity: 1,
      },
    });
    expect(bookingResponse.status()).toBe(201);

    const bookingBody = await bookingResponse.json();
    expect(bookingBody.success).toBe(true);
    expect(bookingBody.data.id).toBeTruthy();
    bookingId = bookingBody.data.id;

    await page.goto(`${APP_BASE_URL}/login`);
    await page.locator('#email').fill(USER_B_EMAIL);
    await page.locator('#password').fill(USER_B_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('link', { name: 'Events', exact: true })).toBeVisible();

    const bookingUrl = `${APP_BASE_URL}/bookings/${bookingId}`;
    await page.goto(bookingUrl);

    const accessDeniedMessage = page.getByText('Access Denied', { exact: false });
    await expect(accessDeniedMessage).toBeVisible();
    console.log(`Attempted booking URL: ${bookingUrl}`);
    console.log(`Access Denied message: ${await accessDeniedMessage.innerText()}`);
  } finally {
    try {
      if (bookingId && authHeaders) {
        const cleanupResponse = await userAApi.delete(`bookings/${bookingId}`, {
          headers: authHeaders,
        });
        expect(cleanupResponse.ok()).toBeTruthy();
      }
    } finally {
      await userAApi.dispose();
    }
  }
});




//-------- Actual solution by the tutor-----------

// import { test, expect } from '@playwright/test';

// const BASE_URL = 'https://eventhub.rahulshettyacademy.com';
// const API_URL  = 'https://api.eventhub.rahulshettyacademy.com/api';

// const YAHOO_USER = { email: 'Use your own credentials - 1', password: '' };
// const GMAIL_USER = { email: 'Use your own credentials - 2', password: '' };

// async function loginAs(page, user) {
//   await page.goto(`${BASE_URL}/login`);
//   await page.getByPlaceholder('you@email.com').fill(user.email);
//   await page.getByLabel('Password').fill(user.password);
//   await page.locator('#login-btn').click();
//   await expect(page.getByRole('link', { name: 'Browse Events →' })).toBeVisible();
// }

// test('gmail user sees Access Denied when viewing yahoo user booking', async ({ page, request }) => {

//   // ── Step 1: Login as Yahoo user via API and get token ─────────────────────
//   const loginRes = await request.post(`${API_URL}/auth/login`, {
//     data: { email: YAHOO_USER.email, password: YAHOO_USER.password },
//   });
//   expect(loginRes.ok()).toBeTruthy();
//   const { token } = await loginRes.json();

//   // ── Step 2: Fetch events via API to get a valid event ID ──────────────────
//   const eventsRes = await request.get(`${API_URL}/events`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   expect(eventsRes.ok()).toBeTruthy();
//   const eventsData = await eventsRes.json();
//   const eventId = eventsData.data[0].id;

//   // ── Step 3: Create a booking via API as Yahoo user ────────────────────────
//   const bookingRes = await request.post(`${API_URL}/bookings`, {
//     headers: { Authorization: `Bearer ${token}` },
//     data: {
//       eventId,
//       customerName:  'Yahoo User',
//       customerEmail: YAHOO_USER.email,
//       customerPhone: '9999999999',
//       quantity:      1,
//     },
//   });
//   expect(bookingRes.ok()).toBeTruthy();
//   const yahooBookingId = (await bookingRes.json()).data.id;

//   console.log(`Yahoo booking created via API. ID: ${yahooBookingId}`);

//   // ── Step 4: Login as Gmail user via UI ────────────────────────────────────
//   await loginAs(page, GMAIL_USER);

//   // ── Step 5: Navigate directly to Yahoo's booking URL as Gmail user ────────
//   await page.goto(`${BASE_URL}/bookings/${yahooBookingId}`, { waitUntil: 'networkidle' });

//   // ── Step 6: Validate Access Denied ───────────────────────────────────────
//   await expect(page.getByText('Access Denied')).toBeVisible();
//   await expect(page.getByText('You are not authorized to view this booking')).toBeVisible();
// });