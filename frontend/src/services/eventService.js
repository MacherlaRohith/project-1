import api from "../utils/api";

export const getEvents = async (filters = {}) => {
  const queryParams = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key]) queryParams.append(key, filters[key]);
  });
  
  const res = await api.get(`/events?${queryParams.toString()}`);
  return res.data;
};

export const getEventById = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data;
};

export const createEvent = async (data) => {
  const res = await api.post("/events", data);
  return res.data;
};

export const getRecommendedEvents = async (filters = {}) => {
  const queryParams = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined) queryParams.append(key, filters[key]);
  });
  
  const res = await api.get(`/events/recommended?${queryParams.toString()}`);
  return res.data;
};

// ================= WISHLIST =================

export const getWishlist = async () => {
  const res = await api.get("/wishlist");
  return res.data;
};

export const addToWishlist = async (eventId) => {
  const res = await api.post("/wishlist/add", { eventId });
  return res.data;
};

export const removeFromWishlist = async (eventId) => {
  const res = await api.delete(`/wishlist/${eventId}`);
  return res.data;
};

// ================= REVIEWS =================

export const submitReview = async (eventId, data) => {
  const res = await api.post(`/events/${eventId}/reviews`, data);
  return res.data;
};

export const getEventReviews = async (eventId) => {
  const res = await api.get(`/events/${eventId}/reviews`);
  return res.data;
};

export const getOrganizerAnalytics = async () => {
  const res = await api.get("/events/organizer/analytics");
  return res.data;
};

export const getEventAttendees = async (eventId) => {
  const res = await api.get(`/events/${eventId}/attendees`);
  return res.data;
};
