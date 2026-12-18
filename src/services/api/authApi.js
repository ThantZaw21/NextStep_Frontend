import axiosClient from "../axios";

export async function login(credentials) {
  return axiosClient.post("/auth/login", credentials);
}

export async function verifyGoogleTwoFactor(data) {
  return axiosClient.post("/auth/google/two-factor", data);
}

export async function register(data) {
  return axiosClient.post("/auth/frontend/register", data);
}

export async function verifyRegistrationEmail(data) {
  return axiosClient.post("/auth/frontend/verify-email", data);
}

export async function resendRegistrationCode(email) {
  return axiosClient.post("/auth/frontend/resend-code", { email });
}

export async function getAuthenticatedUser() {
  return axiosClient.get("/v1/me");
}

export async function logout() {
  return axiosClient.post("/v1/logout");
}

export async function registerCompany(data) {
  return axiosClient.post("/v1/companies/register", data);
}

export async function forgotPassword(data) {
  return axiosClient.post("/auth/forgot-password", data);
}

export async function verifyPasswordResetOtp(data) {
  return axiosClient.post("/auth/reset-password", data);
}

export async function resendPasswordResetCode(email) {
  return axiosClient.post("/auth/resend-code-password", { email });
}

export async function completePasswordReset(data) {
  return axiosClient.post("/auth/complete-reset-password", data);
}
