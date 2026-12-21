// const { test,expect, request } = require('@playwright/test');
// const {customTest} = require('./utils/fixtures');

// customTest("Fixtues demo", async({authenticatedPage, createOrder, testDataForOrder})=>
// {
//     await authenticatedPage.goto("https://rahulshettyacademy.com/client");
//     await authenticatedPage.locator("[routerlink*='myorders']").click();
//     await authenticatedPage.locator("tbody").waitFor();
//     await expect(authenticatedPage.getByText(createOrder.orderId)).toBeVisible();
//     console.log(testDataForOrder.productName);

// });
