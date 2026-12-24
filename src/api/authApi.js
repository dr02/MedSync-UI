import axiosClient from './axiosClient.js';

export const authApi = {
    login: (credentials) => axiosClient.post("/staff/auth/login", credentials),
    register: (userData) => axiosClient.post("/staff/register", userData),
};