import api from "./api";

export const getDonationHistory = async () => {
  const response = await api.get("/donations/history");
  return response.data;
};
