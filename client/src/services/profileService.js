import API from "@/services/api";

export const updateProfile = async (profile) => {
  const response = await API.patch("/profile", profile);
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await API.patch("/profile/password", passwords);
  return response.data;
};

export const uploadProfilePhoto = async (file) => {
  const formData = new FormData();
  formData.append("photo", file);

  const response = await API.post("/profile/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getProfilePhotoUrl = (user) => {
  if (!user?.hasProfilePicture) {
    return null;
  }

  const baseUrl = API.defaults.baseURL.replace(/\/+$/, "");
  const version = user.profilePictureUpdatedAt
    ? `?v=${encodeURIComponent(user.profilePictureUpdatedAt)}`
    : "";

  return `${baseUrl}/profile/photo${version}`;
};
