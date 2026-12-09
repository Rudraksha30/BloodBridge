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

// Request password reset OTP
export const requestPasswordResetOtp = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

// Verify password reset OTP
export const verifyPasswordResetOtp = async (email, otp) => {
  const response = await api.post("/auth/verify-otp", {
    email,
    otp,
  });

  return response.data;
};

// Reset password using reset token
export const resetPassword = async (
  resetToken,
  newPassword,
  confirmPassword,
) => {
  const response = await api.post("/auth/reset-password", {
    resetToken,
    newPassword,
    confirmPassword,
  });

  return response.data;
};
