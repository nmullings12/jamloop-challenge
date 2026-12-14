import { Page, Locator } from "@playwright/test";

export class CampaignListPage {
  readonly page: Page;
  readonly logoutButton: Locator;
  readonly createCampaignButton: Locator;
  readonly campaignsTable: Locator;

  constructor(page: Page) {
    this.page = page;

    this.logoutButton = page.getByRole("button", {
      name: "Log Out",
      exact: true,
    });

    this.createCampaignButton = page.getByRole("button", {
      name: "Create Campaign",
      exact: true,
    });

    this.campaignsTable = page.getByRole("table", {
      name: "Campaigns Table",
    });
  }

  async navigate(): Promise<void> {
    await this.page.goto("/customer/campaigns");
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  async createCampaign(): Promise<void> {
    await this.createCampaignButton.click();
  }

  getCampaignRow(name: string): Locator {
    return this.campaignsTable.getByRole("row").filter({
      has: this.page.getByRole("link", {
        name,
        exact: true,
      }),
    });
  }

  async openCampaign(name: string): Promise<void> {
    await this.getCampaignRow(name)
      .getByRole("link", { name, exact: true })
      .click();
  }
}
