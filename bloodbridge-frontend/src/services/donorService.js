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

// Fetch logged-in donor invitations
export const getMyInvitations = async () => {
  const response = await api.get("/donors/invitations");
  return response.data;
};

// Update donor invitation response
export const updateInvitationResponse = async (responseId, responseStatus) => {
  const response = await api.patch(`/donors/invitations/${responseId}`, {
    responseStatus,
  });

  return response.data;
};
