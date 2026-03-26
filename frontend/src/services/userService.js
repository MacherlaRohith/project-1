import api from "../utils/api";

export const getUserHomeData = async () => {
  const res = await api.get("/users/home");
  return res.data;
};
