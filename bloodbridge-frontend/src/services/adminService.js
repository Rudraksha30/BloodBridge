import api from "./api";

export const getPendingHospitals = async () => {
  const response = await api.get("/admin/hospitals/pending");
  return response.data;
};

export const approveHospital = async (hospitalId) => {
  const response = await api.patch(`/admin/hospitals/${hospitalId}/approve`);
  return response.data;
};

export const rejectHospital = async (hospitalId, rejectionReason) => {
  const response = await api.patch(`/admin/hospitals/${hospitalId}/reject`, {
    rejectionReason,
  });
  return response.data;
};
