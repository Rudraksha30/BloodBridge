import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token only to protected API requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("bloodbridge-token");

    const isPublicRequest =
      config.url?.includes("/auth/") || config.url?.includes("/locations/");

    if (isPublicRequest) {
      delete config.headers.Authorization;
    } else if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
