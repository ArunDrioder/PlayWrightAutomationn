const base = require('@playwright/test');
const {ApiUtils} = require('./ApiUtils.js');
const {request} = require('@playwright/test');
const loginPayload = {userEmail: "thecoolbeautybujjy@gmail.com", userPassword: "Arun@!234"};
const orderPayload = {"orders":[{country:"India",productOrderedId:"6960eae1c941646b7a8b3ed3"}]};
let token

exports.customTest = base.test.extend({

    

    authenticatedPage: async ({browser}, use)=>
        
    {
        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto("https://rahulshettyacademy.com/client");
        await page.locator("#userEmail").fill("thecoolbeautybujjy@gmail.com");
        await page.locator("#userPassword").fill("Arun@!234");
        await page.locator("[value='Login']").click();
        await page.waitForLoadState('networkidle');
        await use(page);
        await context.close();

    },

    createOrder: async({},use)=>
    {
        const apiContext = await request.newContext(); 
        const loginResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/auth/login", 
        
                {
                    data: loginPayload
                })  
                
                const loginResponseJson = await loginResponse.json();
                const token = loginResponseJson.token;
                console.log("The token is: "+" "+token)


                const orderResponse = await apiContext.post("https://rahulshettyacademy.com/api/ecom/order/create-order",
            {
                data: orderPayload,
                headers: {
                    'Authorization' : token,
                    'Content-Type': 'application/json'
                },  
    
})

            const orderResponseJson = await orderResponse.json();
            console.log(orderResponseJson);
            const orderId = orderResponseJson.orders[0];
            await use({token, orderId});

            
            

    },

    testDataForOrder: {
        productName:"ADIDAS ORIGINAL",
        userEmail: "thecoolbeautybujjy@gmail.com",
        userPassword: "Arun@!234",
    }

    
});