import api from "./api";

// Register a new donor
export const registerDonor = async (donorData) => {
  const response = await api.post("/auth/register/donor", donorData);
  return response.data;
};

// Register a new hospital
export const registerHospital = async (hospitalData) => {
  const response = await api.post("/auth/register/hospital", hospitalData);
  return response.data;
};

// Login an existing user
export const loginUser = async (loginData) => {
  const response = await api.post("/auth/login", loginData);
  return response.data;
};
