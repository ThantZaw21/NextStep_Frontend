import axiosClient from "../axios";

export async function login(credentials) {
  return axiosClient.post("/auth/login", credentials);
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
