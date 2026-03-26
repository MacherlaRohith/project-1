import api from "../utils/api";

export const createOrder = async (bookingId) => {
  const res = await api.post("/payments/create-order", { bookingId });
  return res.data;
};

export const verifyPayment = async (data) => {
  const res = await api.post("/payments/verify", data);
  return res.data;
};
