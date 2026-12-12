import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

const axiosInstance = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 20000,
});

let isRefreshing = false;

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
            // Give multipart image uploads (Render + Cloudinary) enough headroom.
            config.timeout = Math.max(config.timeout || 0, 90000);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;

        if (status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            if (!isRefreshing) {
                isRefreshing = true;
                try {
                    const res = await axiosInstance.post("/users/refresh-token");
                    const newToken = res.data?.data?.accessToken;
                    localStorage.setItem("accessToken", newToken);
                    isRefreshing = false;
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return axiosInstance(originalRequest);
                } catch (refreshError) {
                    isRefreshing = false;
                    localStorage.removeItem("accessToken");
                    localStorage.removeItem("user");
                    window.location.href = "/login";
                    return Promise.reject(refreshError);
                }
            }
        }

        const isTimeout =
            error.code === "ECONNABORTED" ||
            error.message?.toLowerCase().includes("timeout");

        const backendMessage = isTimeout
            ? "Upload is taking too long. Please check your internet connection or try a smaller image."
            : error.response?.data?.message ||
              error.message ||
              "Something went wrong";

        return Promise.reject({
            status,
            message: backendMessage,
            data: error.response?.data || null,
        });
    }
);

export default axiosInstance;