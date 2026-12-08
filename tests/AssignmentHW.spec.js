const { test, expect } = require('@playwright/test');

const appUrl = 'https://eventhub.rahulshettyacademy.com';
const apiOrigin = 'https://api.eventhub.rahulshettyacademy.com';
const sandboxWarningText =
  'Your sandbox holds up to 9 bookings and you can create up to 6 custom events. When either limit is reached, the oldest entry is automatically replaced.';

const mockEvents = Array.from({ length: 6 }, (_, index) => ({
  id: 700 + index,
  title: `Mock QA Event ${index + 1}`,
  description: `Mock event ${index + 1} for Sandbox warning verification.`,
  category: 'Conference',
  venue: `QA Venue ${index + 1}`,
  city: 'Hyderabad',
  eventDate: '2027-04-18T09:00:00.000Z',
  price: '1000',
  totalSeats: 200,
  availableSeats: 150,
  imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
  isStatic: true,
  userId: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}));

test('shows Sandbox warning for more than five mocked events', async ({ page }) => {
  const email = process.env.EVENTHUB_EMAIL;
  const password = process.env.EVENTHUB_PASSWORD;

  if (!email || !password) {
    throw new Error('Set EVENTHUB_EMAIL and EVENTHUB_PASSWORD to run this test.');
  }

  await page.goto(`${appUrl}/login`);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByTestId('nav-events')).toBeVisible();

  await page.route(
    url =>
      url.origin === apiOrigin &&
      url.pathname === '/api/events' &&
      url.searchParams.get('page') === '1' &&
      url.searchParams.get('limit') === '12',
    route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: mockEvents,
          pagination: {
            total: mockEvents.length,
            page: 1,
            limit: 12,
            totalPages: 1,
          },
        }),
      }),
  );

  const eventsResponse = page.waitForResponse(
    response =>
      response.url().startsWith(`${apiOrigin}/api/events?`) &&
      new URL(response.url()).searchParams.get('page') === '1' &&
      new URL(response.url()).searchParams.get('limit') === '12',
  );
  await page.getByTestId('nav-events').click();
  expect((await eventsResponse).status()).toBe(200);

  await expect(page.getByTestId('event-card')).toHaveCount(mockEvents.length);
  const sandboxWarning = page.locator('main div.bg-amber-50');
  await expect(sandboxWarning).toBeVisible();
  await expect(sandboxWarning).toContainText(sandboxWarningText);

  const warningMessage = await sandboxWarning.innerText();
  console.log(`Sandbox warning: ${warningMessage}`);
  await page.screenshot({
    path: 'test-results/sandbox-warning-mocked-events.png',
    fullPage: true,
  });
});