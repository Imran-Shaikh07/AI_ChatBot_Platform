import API from "@/services/api";

export const getAdminAnalytics = async () => {
  const response = await API.get("/admin/analytics");
  return response.data.analytics;
};
