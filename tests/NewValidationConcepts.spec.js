import { test, expect } from '@playwright/test';

test("Popup Validations", async ({page})=>
    

    {
        await page.goto("https://rahulshettyacademy.com/AutomationPractice/");
         await page.waitForLoadState('networkidle');
        // await page.goto("https://www.google.com/");
        // await page.goBack();
        // await page.goForward();

        // await expect(page.locator("#displayed-text")).toBeVisible();
        // await page.waitForLoadState('networkidle');
        // await page.locator("#hide-textbox").click();
        // await expect(page.locator("#displayed-text")).toBeHidden();

        //Alert popups handling
        
        await page.locator("#alertbtn").click();
        page.on('dialog', dialog => dialog.accept());
        await page.locator("#confirmbtn").click();
        page.on('dialog', dialog => dialog.dismiss());
        await page.locator("#mousehover").hover();


        //Handling frames

        const pageFrameLocator = page.frameLocator("#courses-iframe");
        await pageFrameLocator.locator("li a[href*='lifetime-access']:visible").click();
        const textCheck = await pageFrameLocator.locator(".text h2").textContent();
        console.log(textCheck.split(" ")[1]);

        //We've completed this code., but we didn't executed it., since at the time of completing this part., the iFrames were not loaded.




})


test("Screenshot & Visual comparison", async ({page})=>
    
{
    await page.goto("https://rahulshettyacademy.com/AutomationPractice/");
    await expect(page.locator("#displayed-text")).toBeVisible();
    await page.locator("#displayed-text").screenshot({path: 'partialScreenshot.png'});
    await page.locator("#hide-textbox").click();
    await page.screenshot({path: 'screenshot.png', fullPage:true});
    
    await expect(page.locator("#displayed-text")).toBeHidden();

    
});

test.only("Visual comparison", async ({page}) => {
    await page.goto("https://www.rediff.com/");

    await expect(page).toHaveScreenshot("landing.png", {
        maxDiffPixels: 200,
        mask: [
            page.locator("#div_pc_adv_download_app"),
            page.locator("#div_advt_right"),
            page.locator(".div_widget_row"),
            page.locator(".div_moneysmall"),
            page.locator("#slider-wrapper"),
            page.locator(".top_stories_container"),
            page.locator("#lwidget_feed_scroller"),
        ],
    });
});