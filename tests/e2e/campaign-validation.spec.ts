import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login-page";
import { CampaignListPage } from "../pages/campaign-list-page";
import { CampaignFormPage } from "../pages/campaign-form-page";
import {
  testUsers,
  generateCampaignData,
  getFutureDate,
} from "../fixtures/test-data";

test.describe("Campaign Validation", () => {
  test("TC-7 - Validate invalid campaign inputs", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const campaignListPage = new CampaignListPage(page);
    const campaignFormPage = new CampaignFormPage(page);

    await loginPage.navigate();

    await loginPage.login(
      testUsers.customerOne.username,
      testUsers.customerOne.password,
    );

    await expect(page).toHaveURL("/customer/campaigns");

    await test.step("Validate required campaign fields", async () => {
      await campaignListPage.createCampaign();
      await expect(page).toHaveURL("/customer/campaigns/create");
      await campaignFormPage.createCampaign();

      const requiredFields = [
        "Name",
        "Budget",
        "Publishers",
        "Devices",
        "Ages",
        "Country",
        "State",
        "City",
        "Zip Code",
      ];

      for (const field of requiredFields) {
        await expect
          .soft(
            page.getByText(`${field} is required.`, {
              exact: true,
            }),
            `${field} should display a required-field validation error`,
          )
          .toBeVisible({ timeout: 5000 });
      }

      await expect(page).toHaveURL("/customer/campaigns/create");
    });

    await test.step("Reject end date before start date", async () => {
      await page.goto("/customer/campaigns/create");

      const campaign = {
        ...generateCampaignData(),
        startDate: getFutureDate(10),
        endDate: getFutureDate(5),
      };

      await campaignFormPage.fillCampaign(campaign);
      await campaignFormPage.createCampaign();

      await expect
        .soft(
          page.getByText("End date must be on or after start date.", {
            exact: true,
          }),
          "An end date before the start date should be rejected",
        )
        .toBeVisible();

      await expect
        .soft(page, "Invalid campaign dates should prevent submission")
        .toHaveURL("/customer/campaigns/create");
    });

    await test.step("Reject negative campaign budget", async () => {
      await page.goto("/customer/campaigns/create");

      const campaign = {
        ...generateCampaignData(),
        budget: "-500",
      };

      await campaignFormPage.fillCampaign(campaign);
      await campaignFormPage.createCampaign();

      await expect.soft(page).toHaveURL("/customer/campaigns/create");

      await campaignListPage.navigate();

      await expect
        .soft(campaignListPage.getCampaignRow(campaign.name))
        .toHaveCount(0);
    });
  });
});
