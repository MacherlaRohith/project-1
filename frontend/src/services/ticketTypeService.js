import api from "../utils/api";

export const getTicketTypesByEvent = async (eventId) => {
  const res = await api.get(`/events/${eventId}`);
  return res.data.ticketTypes;
};
