import api from "./api";

// Mark an accepted donor invitation as a completed donation.
export const completeDonation = async (responseId) => {
  const response = await api.post(`/donations/complete/${responseId}`);

  return response.data;
};
