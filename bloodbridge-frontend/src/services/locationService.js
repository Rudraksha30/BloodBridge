import api from "./api";

// Fetch all countries
export const getCountries = async () => {
  const response = await api.get("/locations/countries");
  return response.data;
};

// Fetch states using country ID
export const getStates = async (countryId) => {
  const response = await api.get(`/locations/states?countryId=${countryId}`);
  return response.data;
};

// Fetch cities using state ID
export const getCities = async (stateId) => {
  const response = await api.get(`/locations/cities?stateId=${stateId}`);
  return response.data;
};

// Fetch localities using city ID
export const getLocalities = async (cityId) => {
  const response = await api.get(`/locations/localities?cityId=${cityId}`);
  return response.data;
};
