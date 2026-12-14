import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login-page";
import { CampaignListPage } from "../pages/campaign-list-page";
import { CampaignFormPage } from "../pages/campaign-form-page";
import { testUsers } from "../fixtures/test-data";

test.describe("Campaign Authorization", () => {
  test("TC-8 - Prevent unauthorized cross-customer campaign access", async ({
    page,
    browser,
    baseURL,
  }) => {
    const loginPage = new LoginPage(page);
    const campaignListPage = new CampaignListPage(page);
    const campaignFormPage = new CampaignFormPage(page);

    let protectedCampaignUrl = "";

    await test.step("Retrieve campaign belonging to customer one", async () => {
      await loginPage.navigate();

      await loginPage.login(
        testUsers.customerOne.username,
        testUsers.customerOne.password,
      );

      await expect(page).toHaveURL("/customer/campaigns");

      await campaignListPage.openCampaign("Campaign One");

      await expect(campaignFormPage.nameInput).toHaveValue("Campaign One");

      protectedCampaignUrl = page.url();
    });

    const secondContext = await browser.newContext({
      baseURL,
    });

    try {
      const secondPage = await secondContext.newPage();

      const secondLoginPage = new LoginPage(secondPage);
      const secondCampaignList = new CampaignListPage(secondPage);
      const secondCampaignForm = new CampaignFormPage(secondPage);

      await test.step("Authenticate as customer two", async () => {
        await secondLoginPage.navigate();

        await secondLoginPage.login(
          testUsers.customerTwo.username,
          testUsers.customerTwo.password,
        );

        await expect(secondPage).toHaveURL("/customer/campaigns");
      });

      await test.step("Verify customer campaign isolation", async () => {
        await expect(
          secondCampaignList.getCampaignRow("Campaign Three"),
        ).toBeVisible();

        await expect(
          secondCampaignList.getCampaignRow("Campaign One"),
        ).toHaveCount(0);
      });

      await test.step("Attempt unauthorized campaign access", async () => {
        await secondPage.goto(protectedCampaignUrl);

        await expect
          .soft(
            secondCampaignForm.nameInput,
            "Customer Two must not view Customer One's campaign information",
          )
          .not.toBeVisible();

        await expect
          .soft(
            secondCampaignForm.saveButton,
            "Customer Two must not access another customer's editing controls",
          )
          .not.toBeVisible();
      });
    } finally {
      await secondContext.close();
    }
  });
});
