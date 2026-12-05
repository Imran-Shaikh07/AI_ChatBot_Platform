import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: {
    defaults: { baseURL: "http://localhost:5000/api/" },
    patch: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("@/services/api", () => ({
  default: api,
}));

import {
  changePassword,
  getProfilePhotoUrl,
  updateProfile,
  uploadProfilePhoto,
} from "./profileService";

describe("profile service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses authenticated profile endpoints and returns response data", async () => {
    const profile = { name: "Updated Name" };
    api.patch.mockResolvedValueOnce({ data: { user: profile } });
    api.patch.mockResolvedValueOnce({ data: { success: true } });

    await expect(updateProfile(profile)).resolves.toEqual({ user: profile });
    await expect(
      changePassword({
        currentPassword: "old-password",
        newPassword: "new-password",
      })
    ).resolves.toEqual({ success: true });

    expect(api.patch).toHaveBeenNthCalledWith(1, "/profile", profile);
    expect(api.patch).toHaveBeenNthCalledWith(
      2,
      "/profile/password",
      {
        currentPassword: "old-password",
        newPassword: "new-password",
      }
    );
  });

  it("uploads photos as multipart form data and versions the private photo URL", async () => {
    const photo = new File(["photo"], "profile.png", { type: "image/png" });
    api.post.mockResolvedValueOnce({ data: { success: true } });

    await expect(uploadProfilePhoto(photo)).resolves.toEqual({
      success: true,
    });

    const [path, formData] = api.post.mock.calls[0];
    expect(path).toBe("/profile/photo");
    expect(formData.get("photo")).toBe(photo);
    expect(api.post.mock.calls[0][2]).toEqual({
      headers: { "Content-Type": "multipart/form-data" },
    });
    expect(
      getProfilePhotoUrl({
        hasProfilePicture: true,
        profilePictureUpdatedAt: "2025-01-02T03:04:05.000Z",
      })
    ).toBe(
      "http://localhost:5000/api/profile/photo?v=2025-01-02T03%3A04%3A05.000Z"
    );
  });

  it("does not produce a photo URL when the account has no uploaded photo", () => {
    expect(getProfilePhotoUrl({ hasProfilePicture: false })).toBeNull();
  });
});
