import api from "./api";

export const getMyBadges = async () => {
  const response = await api.get("/donors/badges");
  return response.data;
};
