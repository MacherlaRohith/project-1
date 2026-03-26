import api from "../utils/api";

export const bookTicket = async (data) => {
  const res = await api.post("/bookings", data);
  return res.data;
};

export const getMyBookings = async () => {
  const res = await api.get("/bookings/my");
  return res.data;
};

export const getUpcomingBookings = async () => {
  const res = await api.get("/bookings/upcoming");
  return res.data;
};

export const getBookingHistory = async () => {
  const res = await api.get("/bookings/history");
  return res.data;
};

export const cancelBooking = async (id) => {
  const res = await api.put(`/bookings/${id}/cancel`);
  return res.data;
};

export const downloadTicketPdf = async (id) => {
  // Use responseType 'blob' to handle binary PDF data
  const res = await api.get(`/bookings/${id}/pdf`, {
    responseType: "blob",
  });
  
  // Create a blob URL and trigger download
  const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `ticket-${id}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
  window.URL.revokeObjectURL(url);
};
