import { Page, Locator } from "@playwright/test";
import { CampaignData } from "../fixtures/test-data";

export class CampaignFormPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly budgetInput: Locator;
  readonly startDateInput: Locator;
  readonly endDateInput: Locator;
  readonly publishersSelect: Locator;
  readonly devicesSelect: Locator;
  readonly genderSelect: Locator;
  readonly agesSelect: Locator;
  readonly countryInput: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipCodeInput: Locator;
  readonly createButton: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.nameInput = page.getByLabel("Name", { exact: true });
    this.budgetInput = page.getByLabel("Budget", { exact: true });
    this.startDateInput = page.getByLabel("Start Date", { exact: true });
    this.endDateInput = page.getByLabel("End Date", { exact: true });

    this.publishersSelect = page.locator('[id="publishers"]');
    this.devicesSelect = page.locator('[id="devices"]');
    this.genderSelect = page.locator('[id="demographic.gender"]');
    this.agesSelect = page.locator('[id="demographic.ages"]');

    this.countryInput = page.getByLabel("Country", { exact: true });
    this.stateInput = page.getByLabel("State", { exact: true });
    this.cityInput = page.getByLabel("City", { exact: true });
    this.zipCodeInput = page.getByLabel("Zip Code", { exact: true });

    this.createButton = page.getByRole("button", {
      name: "Create Campaign",
      exact: true,
    });

    this.saveButton = page.getByRole("button", {
      name: "Save Campaign",
      exact: true,
    });
  }

  async enterDate(input: Locator, date: string): Promise<void> {
    const [year, month, day] = date.split("-");

    await input.fill(`${month}/${day}/${year}`);
    await input.press("Tab");
  }

  async selectMultipleOptions(
    dropdown: Locator,
    options: string[],
  ): Promise<void> {
    await dropdown.click();

    const listbox = this.page.getByRole("listbox");

    const availableOptions = listbox.getByRole("option");
    await availableOptions.first().waitFor({ state: "visible" });

    for (const option of await availableOptions.all()) {
      const selected = (await option.getAttribute("aria-selected")) === "true";

      const text = (await option.innerText()).trim();
      const shouldBeSelected = options.includes(text);

      if (selected !== shouldBeSelected) {
        await option.click();
      }
    }

    await this.page.keyboard.press("Escape");
  }

  async selectSingleOption(dropdown: Locator, option: string): Promise<void> {
    await dropdown.click();

    await this.page.getByRole("option", { name: option, exact: true }).click();
  }

  async fillCampaign(data: CampaignData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.budgetInput.fill(data.budget);

    await this.enterDate(this.startDateInput, data.startDate);
    await this.enterDate(this.endDateInput, data.endDate);

    await this.selectMultipleOptions(this.publishersSelect, data.publishers);

    await this.selectMultipleOptions(this.devicesSelect, data.devices);

    await this.selectSingleOption(this.genderSelect, data.gender);

    await this.selectMultipleOptions(this.agesSelect, data.ages);

    await this.countryInput.fill(data.country);
    await this.stateInput.fill(data.state);
    await this.cityInput.fill(data.city);
    await this.zipCodeInput.fill(data.zipCode);
  }

  async createCampaign(): Promise<void> {
    await this.createButton.click();
  }

  async saveCampaign(): Promise<void> {
    await this.saveButton.click();
  }
}
