import api from "./api";

// Test protected hospital API access
export const testHospitalAccess = async () => {
  const response = await api.get("/hospitals/test");
  return response.data;
};
