import api from "./api";

export const downloadCertificate = async (certificateId) => {
  const response = await api.get(`/certificates/${certificateId}/download`, {
    responseType: "blob",
  });

  return response.data;
};
