import axios from "axios";

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) { config.headers.Authorization = `Bearer ${token}` }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const backEndError = error.response?.data;
        const normalizedError = {
            status: error.response?.status || 500,
            message: backEndError?.message || error.message || "Something went wrong. Please try again.",
            traceId: backEndError?.traceId || 'N/A',
            isConflict: error.response?.status === 409,
        };
        if(normalizedError.status === 401) { localStorage.removeItem('token') }
        return Promise.reject(normalizedError)
    }
);

export default axiosClient;