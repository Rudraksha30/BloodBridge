import api from "./api";

export const getScoreHistory = async () => {
  const response = await api.get("/score-history");
  return response.data;
};
