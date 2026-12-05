
import API from "@/services/api";

export const getPreferences = async () => {
  const response = await API.get("/preferences");
  return response.data.preferences;
};

export const updatePreferences = async (preferences) => {
  const response = await API.patch("/preferences", preferences);
  return response.data;
};
