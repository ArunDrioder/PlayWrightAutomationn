import { test, expect } from '@playwright/test';

const EVENTS_API_URL = 'https://api.eventhub.rahulshettyacademy.com/api/events';
const EVENTS_API_ORIGIN = new URL(EVENTS_API_URL).origin;
const isEventsListUrl = url =>
  url.origin === EVENTS_API_ORIGIN && url.pathname === '/api/events';
const isPaginatedEventsResponse = response => {
  const url = new URL(response.url());
  return (
    isEventsListUrl(url) &&
    url.searchParams.get('page') === '1' &&
    url.searchParams.get('limit') === '12'
  );
};
const SANDBOX_WARNING =
  'Your sandbox holds up to 9 bookings and you can create up to 6 custom events. When either limit is reached, the oldest entry is automatically replaced.';

test('shows the sandbox warning for six intercepted events', async ({ page }) => {
  await page.goto('https://eventhub.rahulshettyacademy.com/login');
  await page.locator('#email').fill('arunprasadh.s@gmail.com');
  await page.locator('#password').fill('Arun@7274');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('link', { name: 'Events', exact: true })).toBeVisible();

  const liveResponsePromise = page.waitForResponse(isPaginatedEventsResponse);
  await page.getByRole('link', { name: 'Events', exact: true }).click();

  const liveResponse = await liveResponsePromise;
  const liveUrl = new URL(liveResponse.url());
  const livePayload = await liveResponse.json();
  expect(liveResponse.status()).toBe(200);
  expect(liveUrl.pathname).toBe('/api/events');
  expect(liveUrl.searchParams.get('page')).toBe('1');
  expect(liveUrl.searchParams.get('limit')).toBe('12');
  expect(livePayload.success).toBe(true);
  expect(livePayload.data).toHaveLength(3);
  expect(livePayload.pagination).toMatchObject({ total: 3, page: 1, limit: 12, totalPages: 1 });
  console.log(
    `Live events API: ${liveResponse.url()} [${liveResponse.status()}], ` +
      `shape: { success, data[${livePayload.data.length}], pagination }`
  );

  const mockPayload = {
    success: true,
    data: [
      {
        id: 1001, title: 'Mock Festival', description: 'Mock event', category: 'Festival',
        venue: 'Venue 1', city: 'Delhi', eventDate: '2027-10-20T17:00:00.000Z', price: '300',
        totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.874Z',
        updatedAt: '2026-11-15T09:02:15.239Z',
      },
      {
        id: 1002, title: 'Mock Concert', description: 'Mock event', category: 'Concert',
        venue: 'Venue 2', city: 'Los Angeles', eventDate: '2027-07-11T19:00:00.000Z',
        price: '2500', totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.864Z',
        updatedAt: '2026-12-07T18:52:03.388Z',
      },
      {
        id: 1003, title: 'Mock Conference', description: 'Mock event', category: 'Conference',
        venue: 'Venue 3', city: 'Hyderabad', eventDate: '2027-04-18T09:00:00.000Z',
        price: '1500', totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.852Z',
        updatedAt: '2026-10-15T09:57:28.825Z',
      },
      {
        id: 1004, title: 'Mock Workshop', description: 'Mock event', category: 'Workshop',
        venue: 'Venue 4', city: 'Mumbai', eventDate: '2027-08-01T10:00:00.000Z',
        price: '500', totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.852Z',
        updatedAt: '2026-10-15T09:57:28.825Z',
      },
      {
        id: 1005, title: 'Mock Sports Event', description: 'Mock event', category: 'Sports',
        venue: 'Venue 5', city: 'Bangalore', eventDate: '2027-08-02T10:00:00.000Z',
        price: '700', totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.852Z',
        updatedAt: '2026-10-15T09:57:28.825Z',
      },
      {
        id: 1006, title: 'Mock City Festival', description: 'Mock event', category: 'Festival',
        venue: 'Venue 6', city: 'Pune', eventDate: '2027-08-03T10:00:00.000Z',
        price: '900', totalSeats: 100, availableSeats: 80,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        isStatic: true, userId: null, createdAt: '2026-09-14T02:39:14.852Z',
        updatedAt: '2026-10-15T09:57:28.825Z',
      },
    ],
    pagination: { total: 6, page: 1, limit: 12, totalPages: 1 },
  };

  await page.route(
    isEventsListUrl,
    route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockPayload),
      })
  );

  const mockResponsePromise = page.waitForResponse(isPaginatedEventsResponse);
  await page.reload();
  expect((await mockResponsePromise).status()).toBe(200);

  await expect(page.locator('main article')).toHaveCount(6);
  const sandboxWarning = page.getByText(SANDBOX_WARNING, { exact: true });
  await expect(sandboxWarning).toBeVisible();
  console.log(`Sandbox warning banner: ${await sandboxWarning.innerText()}`);
  await page.pause();
});