import api from "./api";

// Create a new blood request
export const createBloodRequest = async (requestData) => {
  const response = await api.post("/blood-requests", requestData);
  return response.data;
};

// Get blood requests created by the logged-in hospital
export const getMyBloodRequests = async () => {
  const response = await api.get("/blood-requests/my");
  return response.data;
};

// Find potential donors for a blood request
export const getPotentialDonors = async (requestId, radiusKm = 10) => {
  const response = await api.get(
    `/blood-requests/${requestId}/potential-donors`,
    {
      params: {
        radiusKm,
      },
    },
  );

  return response.data;
};

// Invite a donor to a blood request
export const inviteDonor = async (requestId, donorId) => {
  const response = await api.post(`/blood-requests/${requestId}/invitations`, {
    donorId,
  });

  return response.data;
};

// Get donor responses for a blood request
export const getRequestResponses = async (requestId) => {
  const response = await api.get(`/blood-requests/${requestId}/responses`);

  return response.data;
};
