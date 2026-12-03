import api from "./api";

// Test protected donor API access
export const testDonorAccess = async () => {
  const response = await api.get("/donors");
  return response.data;
};

// Fetch logged-in donor profile
export const getDonorProfile = async () => {
  const response = await api.get("/donors/profile");
  return response.data;
};

// Update donor availability
export const updateDonorAvailability = async (availabilityStatus) => {
  const response = await api.patch("/donors/availability", {
    availabilityStatus,
  });

  return response.data;
};
