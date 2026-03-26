import api from "../utils/api";

export const checkInTicket = async (bookingId) => {
  const res = await api.post(`/checkin/${bookingId}`);
  return res.data;
};

export const verifyTicket = async (bookingId) => {
  const res = await api.put(`/admin/bookings/verify/${bookingId}`);
  return res.data;
};
