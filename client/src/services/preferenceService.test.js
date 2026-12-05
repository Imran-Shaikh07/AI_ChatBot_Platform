import { afterEach, describe, expect, it, vi } from "vitest";
import API from "@/services/api";
import { getPreferences, updatePreferences } from "./preferenceService";

vi.mock("@/services/api", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe("preference services", () => {
  it("returns saved preferences from the API response", async () => {
    const preferences = { theme: "light", responseStyle: "concise" };
    API.get.mockResolvedValue({ data: { preferences } });

    await expect(getPreferences()).resolves.toEqual(preferences);
    expect(API.get).toHaveBeenCalledWith("/preferences");
  });

  it("sends preference updates and returns the API result", async () => {
    const updates = { theme: "dark" };
    const result = { success: true, preferences: updates };
    API.patch.mockResolvedValue({ data: result });

    await expect(updatePreferences(updates)).resolves.toEqual(result);
    expect(API.patch).toHaveBeenCalledWith("/preferences", updates);
  });
});
