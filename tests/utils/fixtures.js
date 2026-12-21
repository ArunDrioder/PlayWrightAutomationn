// const base = require('@playwright/test');
// const {ApiUtils} = require('./ApiUtils.js');
// const {request} = require('@playwright/test');
// const loginPayload = {userEmail: "thecoolbeautybujjy@gmail.com", userPassword: "Arun@!234"};
// const orderPayload = {"orders":[{country:"India",productOrderedId:"6960eae1c941646b7a8b3ed3"}]};
// let token

// exports.customTest = base.test.extend({

    

//     authenticatedPage: async ({browser}, use)=>
        
//     {
//         const context = await browser.newContext();
//         const page = await context.newPage();
//         await page.goto("https://rahulshettyacademy.com/client");
//         await page.locator("#userEmail").fill("thecoolbeautybujjy@gmail.com");
//         await page.locator("#userPassword").fill("Arun@!234");
//         await page.locator("[value='Login']").click();
//         await page.waitForLoadState('networkidle');
//         await use(page);
//         await context.close();

//     },

//     createOrder: async({},use)=>
//     {
//         const apiContext = await request.newContext(); 
//         const loginResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/auth/login", 
        
//                 {
//                     data: loginPayload
//                 })  
                
//                 const loginResponseJson = await loginResponse.json();
//                 const token = loginResponseJson.token;
//                 console.log("The token is: "+" "+token)


//                 const orderResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/order/create-order",
//             {
//                 data: orderPayload,
//                 headers: {
//                     'Authorization' : token,
//                     'Content-Type': 'application/json'
//                 },  
    
// })

//             const orderResponseJson = await orderResponse.json();
//             console.log(orderResponseJson);
//             const orderId = orderResponseJson.orders[0];
//             await use({token, orderId});

            
            

//     },

//     testDataForOrder: {
//         productName:"ADIDAS ORIGINAL",
//         userEmail: "thecoolbeautybujjy@gmail.com",
//         userPassword: "Arun@!234",
//     }

    
// });





const base = require('@playwright/test');

const UI_BASE = 'https://eventhub.rahulshettyacademy.com';
const API_BASE = 'https://api.eventhub.rahulshettyacademy.com/api';

const CREDENTIALS = {
  email: 'arunprasadh.s@gmail.com',
  password: 'Arun@7274',
};

exports.test = base.test.extend({
  // Fixture 1: logs in through the UI and hands the authenticated page to the test.
  authenticatedPage: async ({ page }, use) => {
    await page.goto(`${UI_BASE}/login`);
    await page.getByRole('textbox', { name: 'Email' }).fill(CREDENTIALS.email);
    await page.getByRole('textbox', { name: 'Password' }).fill(CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    // Successful login redirects from /login to the home page (/).
    await page.waitForURL((url) => !url.pathname.startsWith('/login'));
    await use(page);
  },

  // Fixture 2: no UI. Logs in via API, creates an event via POST /events,
  // and hands the created event (id, title, ...) to the test.
  createEvent: async ({ request }, use) => {
    const loginResponse = await request.post(`${API_BASE}/auth/login`, {
      data: CREDENTIALS,
    });
    base.expect(loginResponse.ok(), 'API login should succeed').toBeTruthy();
    const { token } = await loginResponse.json();

    const eventDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const createResponse = await request.post(`${API_BASE}/events`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        title: `Fixture Event ${Date.now()}`,
        description: 'Event created by the createEvent fixture',
        category: 'Conference',
        venue: 'Fixture Venue',
        city: 'Chennai',
        eventDate,
        price: 500,
        totalSeats: 100,
      },
    });
    base.expect(createResponse.status(), 'POST /events should return 201').toBe(201);

    const body = await createResponse.json();
    const createdEvent = body.data; // { id, title, category, venue, city, ... }
    await use(createdEvent);
  },
});

exports.expect = base.expect;