import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login-page";
import { testUsers } from "../fixtures/test-data";
import { CampaignListPage } from "../pages/campaign-list-page";

test.describe("Authentication", () => {
  test("TC-1 - Successful login", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();

    await loginPage.login(
      testUsers.customerOne.username,
      testUsers.customerOne.password,
    );

    await expect(page).toHaveURL("/customer/campaigns");
    const campaignListPage = new CampaignListPage(page);
    await expect(campaignListPage.campaignsTable).toBeVisible();
    await expect(campaignListPage.logoutButton).toBeVisible();
  });

  test("TC-2 - Invalid login", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();

    await loginPage.login(
      testUsers.invalidUser.username,
      testUsers.invalidUser.password,
    );

    await expect(loginPage.authenticationError).toBeVisible();
    await expect(page).toHaveURL("/login");
  });

  test("TC-3 - Login input validation", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await test.step("Validate empty credentials", async () => {
      await loginPage.navigate();
      await loginPage.clickSignIn();

      await expect(loginPage.usernameRequiredError).toBeVisible();
      await expect(page).toHaveURL("/login");
    });
    await test.step("Validate invalid email format", async () => {
      await loginPage.navigate();

      await loginPage.login("invalid-email", testUsers.customerOne.password);

      await expect(loginPage.invalidEmailError).toBeVisible();
      await expect(page).toHaveURL("/login");
    });
  });

  test("TC-4 - Logout and session management", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const campaignListPage = new CampaignListPage(page);

    await test.step("Establish authenticated session", async () => {
      await loginPage.navigate();

      await loginPage.login(
        testUsers.customerOne.username,
        testUsers.customerOne.password,
      );

      await expect(page).toHaveURL("/customer/campaigns");
    });

    await test.step("Terminate authenticated session", async () => {
      await campaignListPage.logout();

      await expect(page).toHaveURL("/");

      await expect(
        page.getByRole("button", {
          name: "Sign In",
          exact: true,
        }),
      ).toBeVisible();

      await expect(campaignListPage.logoutButton).not.toBeVisible();
    });

    await test.step("Verify protected page access is denied", async () => {
      await campaignListPage.navigate();

      await expect(page).toHaveURL("/login");
      await expect(loginPage.signInButton).toBeVisible();
    });
  });
});
