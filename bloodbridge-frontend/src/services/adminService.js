import api from "./api";

// ---------------- HOSPITAL VERIFICATION ----------------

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

// ---------------- NO-SHOW APPEAL MANAGEMENT ----------------

export const getPendingAppeals = async () => {
  const response = await api.get("/admin/appeals/pending");
  return response.data;
};

export const approveAppeal = async (appealId) => {
  const response = await api.patch(`/admin/appeals/${appealId}/approve`);
  return response.data;
};

export const rejectAppeal = async (appealId) => {
  const response = await api.patch(`/admin/appeals/${appealId}/reject`);
  return response.data;
};

// ---------------- DONOR MANAGEMENT ----------------

export const getAllDonors = async () => {
  const response = await api.get("/admin/donors");
  return response.data;
};

export const searchAndFilterDonors = async (filters) => {
  const response = await api.get("/admin/donors/search", {
    params: filters,
  });
  return response.data;
};

export const getDonorDetails = async (donorId) => {
  const response = await api.get(`/admin/donors/${donorId}`);
  return response.data;
};

export const updateDonorAccountStatus = async (donorId, accountStatus) => {
  const response = await api.patch(`/admin/donors/${donorId}/status`, {
    accountStatus,
  });
  return response.data;
};

// ---------------- HOSPITAL MANAGEMENT ----------------

export const getAllHospitals = async () => {
  const response = await api.get("/admin/hospitals");
  return response.data;
};

export const searchAndFilterHospitals = async (filters) => {
  const response = await api.get("/admin/hospitals/search", {
    params: filters,
  });
  return response.data;
};

export const getHospitalManagementDetails = async (hospitalId) => {
  const response = await api.get(`/admin/hospitals/${hospitalId}`);
  return response.data;
};

// ---------------- DONATION MONITORING ----------------

export const getAllDonations = async () => {
  const response = await api.get("/admin/donations");
  return response.data;
};

export const searchAndFilterDonations = async (filters) => {
  const response = await api.get("/admin/donations/search", {
    params: filters,
  });
  return response.data;
};

// ---------------- ADMIN DASHBOARD STATISTICS ----------------

export const getAdminDashboardStats = async () => {
  const response = await api.get("/admin/dashboard/stats");
  return response.data;
};

// ---------------- ADMIN NOTIFICATIONS ----------------

export const getAdminNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

// ---------------- ADMIN ACTIVITY LOGS ----------------

export const getAdminActivityLogs = async () => {
  const response = await api.get("/admin/activity-logs");
  return response.data;
};

// ---------------- ADMIN PROFILE MANAGEMENT ----------------

export const getAdminProfile = async () => {
  const response = await api.get("/admin/profile");
  return response.data;
};

export const updateAdminProfile = async (profileData) => {
  const response = await api.patch("/admin/profile", profileData);
  return response.data;
};

export const changeAdminPassword = async (passwordData) => {
  const response = await api.patch("/admin/change-password", passwordData);
  return response.data;
};
