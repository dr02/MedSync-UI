import axiosClient from './axiosClient';

export const staffApi = {
    getAllStaff: (page = 0, size = 25) => axiosClient.get('/staff', {params: {page, size}}),
    registerStaff: (data) => axiosClient.post('/staff/register', data),
    updateStaff: (staffId, data) => axiosClient.put(`/staff/update/${staffId}`, data),
    resignStaff: (staffId) => axiosClient.delete(`/staff/resign/${staffId}`),
    searchStaffByName: (name, page = 0, size = 20) => axiosClient.get('/staff/search-by-staff-name', {params: {name, page, size}}),
    getUnavailableDates: (doctorId) => axiosClient.get(`/doctor-schedule/${doctorId}/unavailable-dates`),
    markUnavailable: (doctorId, dates) => axiosClient.post(`/doctor-schedule/${doctorId}/mark-unavailable`, dates),
    markAvailable: (staffId, dates) => axiosClient.delete('/doctor-schedule/mark-available', {params: {staffId}, data: dates})
}