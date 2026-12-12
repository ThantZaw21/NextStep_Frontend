import axios from "axios";

const axiosClient = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(/\/$/, ""),
  headers: { Accept: "application/json" },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;  
});

axiosClient.interceptors.response.use(
  ({ data }) => data?.data && (data.data.token || data.data.success) ? data.data : data,
  (error) => {
    const data = error.response?.data || {};
    const firstFieldError = Object.values(data.errors || {}).flat()[0];
    const normalizedError = new Error(
      firstFieldError || data.message || (error.response
        ? "The request failed."
        : "Could not connect to the server. Please try again."),
    );
    normalizedError.fields = data.errors || {};
    normalizedError.status = error.response?.status;
    return Promise.reject(normalizedError);
  },
);

export default axiosClient;
