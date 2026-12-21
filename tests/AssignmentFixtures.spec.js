const { test, expect } = require('./utils/fixtures');

test('created event is visible on the events page', async ({ authenticatedPage, createEvent }) => {
  await authenticatedPage.goto('https://eventhub.rahulshettyacademy.com/events');
  await expect(authenticatedPage.getByRole('heading', { name: createEvent.title })).toBeVisible();
});