import api from "../utils/api";

export const loginUser = async (data) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const registerUser = async (data) => {
  const res = await api.post("/auth/register", data);
  return res.data;
};

export const forgotPassword = async (data) => {
  const res = await api.post("/auth/forgot-password", data);
  return res.data;
};

export const verifyOtp = async (data) => {
  const res = await api.post("/auth/verify-otp", data);
  return res.data;
};

export const resetPasswordWithOtp = async (data) => {
  const res = await api.post("/auth/reset-password-otp", data);
  return res.data;
};

export const resetPassword = async (token, data) => {
  const res = await api.post(`/auth/reset-password/${token}`, data);
  return res.data;
};
