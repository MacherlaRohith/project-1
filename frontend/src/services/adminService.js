import api from "../utils/api";

export const getAdminDashboardStats = async () => {
  const res = await api.get("/admin/dashboard");
  return res.data;
};
