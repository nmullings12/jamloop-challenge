export const testUsers = {
  customerOne: {
    username: "1@test.com",
    password: "Test123",
  },

  customerTwo: {
    username: "2@test.com",
    password: "Test123",
  },

  invalidUser: {
    username: "invalid@test.com",
    password: "InvalidPassword",
  },
};
export interface CampaignData {
  name: string;
  budget: string;
  startDate: string;
  endDate: string;
  publishers: string[];
  devices: string[];
  gender: string;
  ages: string[];
  country: string;
  state: string;
  city: string;
  zipCode: string;
}

export function getFutureDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function generateCampaignData(): CampaignData {
  return {
    name: `Automation Campaign ${Date.now()}`,
    budget: "5000",
    startDate: getFutureDate(0),
    endDate: getFutureDate(10),
    publishers: ["Hulu", "ABC"],
    devices: ["CTV", "Web Browser"],
    gender: "Any",
    ages: ["20 yrs - 35 yrs"],
    country: "United States",
    state: "Georgia",
    city: "Atlanta",
    zipCode: "30303",
  };
}
