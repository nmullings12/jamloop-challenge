import { Page, Locator } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly authenticationError: Locator;
  readonly usernameRequiredError: Locator;
  readonly invalidEmailError: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.getByLabel("Username", {
      exact: true,
    });

    this.passwordInput = page.getByLabel("Password", {
      exact: true,
    });

    this.signInButton = page.locator("#login-form").getByRole("button", {
      name: "Sign In",
      exact: true,
    });

    this.authenticationError = page.getByText(
      "Username or password is incorrect.",
      { exact: true },
    );
    this.usernameRequiredError = page.getByText("Username is required.", {
      exact: true,
    });
    this.invalidEmailError = page.getByText("Username must be a valid email.", {
      exact: true,
    });
  }

  async navigate(): Promise<void> {
    await this.page.goto("/login");
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickSignIn(): Promise<void> {
    await this.signInButton.click();
  }

  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickSignIn();
  }
}
