import api from "./api";

// Get invitations received by the logged-in donor
export const getMyInvitations = async () => {
  const response = await api.get("/donors/invitations");
  return response.data;
};

// Accept or decline an invitation
export const updateInvitationResponse = async (responseId, responseStatus) => {
  const response = await api.patch(`/donors/invitations/${responseId}`, {
    responseStatus,
  });

  return response.data;
};
