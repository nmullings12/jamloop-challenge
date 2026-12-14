import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login-page";
import { CampaignListPage } from "../pages/campaign-list-page";
import { CampaignFormPage } from "../pages/campaign-form-page";
import {
  testUsers,
  generateCampaignData,
  getFutureDate,
} from "../fixtures/test-data";

test.describe("Campaign Management", () => {
  let campaignListPage: CampaignListPage;
  let campaignFormPage: CampaignFormPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    campaignListPage = new CampaignListPage(page);
    campaignFormPage = new CampaignFormPage(page);

    await loginPage.navigate();

    await loginPage.login(
      testUsers.customerOne.username,
      testUsers.customerOne.password,
    );

    await expect(page).toHaveURL("/customer/campaigns");
  });

  test("TC-5 - Create campaign and verify saved data", async ({ page }) => {
    const campaign = generateCampaignData();

    await test.step("Create a valid campaign", async () => {
      await campaignListPage.createCampaign();
      await campaignFormPage.fillCampaign(campaign);
      await campaignFormPage.createCampaign();

      await expect(page).toHaveURL("/customer/campaigns");
    });

    await test.step("Verify campaign list information", async () => {
      const row = campaignListPage.getCampaignRow(campaign.name);
      const cells = row.getByRole("cell");

      await expect(row).toBeVisible();

      await expect.soft(cells.nth(0)).toHaveText(campaign.name);

      await expect
        .soft(
          cells.nth(1),
          "Campaign start date should match the selected date",
        )
        .toHaveText(campaign.startDate);

      await expect
        .soft(cells.nth(2), "Campaign end date should match the selected date")
        .toHaveText(campaign.endDate);

      await expect.soft(cells.nth(3)).toHaveText(campaign.country);

      await expect.soft
        .poll(
          async () =>
            (await cells.nth(4).innerText())
              .split(",")
              .map((value) => value.trim())
              .sort(),
          { message: "Displayed publishers should match selected publishers" },
        )
        .toEqual([...campaign.publishers].sort());

      await expect.soft
        .poll(
          async () =>
            (await cells.nth(5).innerText())
              .split(",")
              .map((value) => value.trim())
              .sort(),
          { message: "Displayed devices should match selected devices" },
        )
        .toEqual([...campaign.devices].sort());
    });

    await test.step("Reopen campaign and verify persisted information", async () => {
      await campaignListPage.openCampaign(campaign.name);

      await expect.soft(campaignFormPage.nameInput).toHaveValue(campaign.name);

      await expect
        .soft(campaignFormPage.budgetInput)
        .toHaveValue(campaign.budget);

      const [startYear, startMonth, startDay] = campaign.startDate.split("-");
      await expect
        .soft(
          campaignFormPage.startDateInput,
          "Persisted start date should match the selected date",
        )
        .toHaveValue(`${startMonth}/${startDay}/${startYear}`);

      const [endYear, endMonth, endDay] = campaign.endDate.split("-");
      await expect
        .soft(
          campaignFormPage.endDateInput,
          "Persisted end date should match the selected date",
        )
        .toHaveValue(`${endMonth}/${endDay}/${endYear}`);

      await expect
        .soft(campaignFormPage.countryInput)
        .toHaveValue(campaign.country);

      await expect
        .soft(campaignFormPage.stateInput)
        .toHaveValue(campaign.state);

      await expect.soft(campaignFormPage.cityInput).toHaveValue(campaign.city);

      await expect
        .soft(campaignFormPage.zipCodeInput)
        .toHaveValue(campaign.zipCode);

      await expect
        .soft(campaignFormPage.genderSelect)
        .toHaveText(campaign.gender);

      for (const age of campaign.ages) {
        await expect.soft(campaignFormPage.agesSelect).toContainText(age);
      }

      for (const publisher of campaign.publishers) {
        await expect
          .soft(campaignFormPage.publishersSelect)
          .toContainText(publisher);
      }
      for (const device of campaign.devices) {
        await expect.soft(campaignFormPage.devicesSelect).toContainText(device);
      }
    });
  });

  test("TC-6 - Edit campaign and verify updated data", async ({ page }) => {
    const original = generateCampaignData();

    const updated = {
      ...original,
      name: `${original.name} Updated`,
      budget: "7500",
      startDate: getFutureDate(2),
      endDate: getFutureDate(15),
      publishers: ["Discovery", "ABC"],
      devices: ["CTV", "Mobile Device"],
    };

    await test.step("Create campaign for editing", async () => {
      await campaignListPage.createCampaign();
      await campaignFormPage.fillCampaign(original);
      await campaignFormPage.createCampaign();

      await expect(page).toHaveURL("/customer/campaigns");

      await expect(
        campaignListPage.getCampaignRow(original.name),
      ).toBeVisible();
    });

    await test.step("Modify existing campaign", async () => {
      await campaignListPage.openCampaign(original.name);
      await campaignFormPage.fillCampaign(updated);
      await campaignFormPage.saveCampaign();

      await expect(page).toHaveURL("/customer/campaigns");
    });

    await test.step("Verify updated campaign information", async () => {
      const row = campaignListPage.getCampaignRow(updated.name);
      const cells = row.getByRole("cell");

      await expect(row).toBeVisible();

      await expect
        .soft(campaignListPage.getCampaignRow(original.name))
        .toHaveCount(0);

      await expect.soft(cells.nth(0)).toHaveText(updated.name);

      await expect
        .soft(cells.nth(1), "Start date should match the selected start date")
        .toHaveText(updated.startDate);

      await expect
        .soft(cells.nth(2), "End date should match the selected end date")
        .toHaveText(updated.endDate);

      await expect.soft(cells.nth(3)).toHaveText(updated.country);

      await expect.soft
        .poll(
          async () =>
            (await cells.nth(4).innerText())
              .split(",")
              .map((value) => value.trim())
              .sort(),
          { message: "Displayed publishers should match selected publishers" },
        )
        .toEqual([...updated.publishers].sort());

      await expect.soft
        .poll(
          async () =>
            (await cells.nth(5).innerText())
              .split(",")
              .map((value) => value.trim())
              .sort(),
          { message: "Displayed devices should match selected devices" },
        )
        .toEqual([...updated.devices].sort());
    });

    await test.step("Verify changes persisted after reopening", async () => {
      await campaignListPage.openCampaign(updated.name);

      await expect.soft(campaignFormPage.nameInput).toHaveValue(updated.name);

      await expect
        .soft(campaignFormPage.budgetInput)
        .toHaveValue(updated.budget);

      const [startYear, startMonth, startDay] = updated.startDate.split("-");
      await expect
        .soft(
          campaignFormPage.startDateInput,
          "Persisted start date should match the selected date",
        )
        .toHaveValue(`${startMonth}/${startDay}/${startYear}`);

      const [endYear, endMonth, endDay] = updated.endDate.split("-");
      await expect
        .soft(
          campaignFormPage.endDateInput,
          "Persisted end date should match the selected date",
        )
        .toHaveValue(`${endMonth}/${endDay}/${endYear}`);

      for (const publisher of updated.publishers) {
        await expect
          .soft(campaignFormPage.publishersSelect)
          .toContainText(publisher);
      }

      for (const device of updated.devices) {
        await expect.soft(campaignFormPage.devicesSelect).toContainText(device);
      }
    });
  });
});
