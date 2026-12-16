import axios from "axios";
import { clearAuth } from "./api/authStorage";

const axiosClient = axios.create({
  baseURL: (
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
  ).replace(/\/$/, ""),
  headers: {
    Accept: "application/json",
  },
});

// Attach authentication token to every request.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Normalize API responses and errors.
axiosClient.interceptors.response.use(
  ({ data }) =>
    data?.data && (data.data.token || data.data.success) ? data.data : data,

  (error) => {
    const data = error.response?.data || {};
    const requestUrl = error.config?.url || "";
    const isLoginRequest = requestUrl.includes("/auth/login");
    const token = localStorage.getItem("auth_token");

    if (error.response?.status === 401 && token && !isLoginRequest) {
      const returnTo =
        window.location.pathname === "/login"
          ? null
          : `${window.location.pathname}${window.location.search}${window.location.hash}`;

      clearAuth();

      if (returnTo) {
        window.location.replace(
          `/login?redirect=${encodeURIComponent(returnTo)}&reason=session-expired`,
        );
      }
    }

    // Redirect suspended company users to the suspension page.
    if (
      data.code === "COMPANY_SUSPENDED" &&
      window.location.pathname !== "/company/suspended"
    ) {
      window.location.replace("/company/suspended");
    }

    if (data.code === "USER_SUSPENDED") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/user/suspended") {
        window.location.replace("/user/suspended");
      }
    }

    const firstFieldError = Object.values(data.errors || {}).flat()[0];

    const normalizedError = new Error(
      firstFieldError ||
        data.message ||
        (error.response
          ? "The request failed."
          : "Could not connect to the server. Please try again."),
    );

    normalizedError.fields = data.errors || {};
    normalizedError.status = error.response?.status;
    normalizedError.code = data.code || null;

    return Promise.reject(normalizedError);
  },
);

export default axiosClient;
