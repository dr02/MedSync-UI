import axiosClient from './axiosClient';

export const appointmentApi = {
    bookAppointment: (data) => axiosClient.post('/appointments/book-appointment', data),
    getAllFutureAppointments: (doctorId, page = 0, size = 20) => axiosClient.get(`/appointments/all-future-appointments/${doctorId}`, {params: {page, size}}),
    getAppointmentsByDate: (date = formatLocalDateISO(new Date()), page = 0, size = 20) => axiosClient.get(`/appointments/${date}`, {params: {page, size}}),
    getAppointmentsByDoctorIdAndDate: (doctorId, date = formatLocalDateISO(new Date()), page = 0, size = 20) => axiosClient.get(`/appointments/${doctorId}/${date}`, {params: {page, size}}),
    rescheduleAppointment: (appointmentId, data) => axiosClient.put(`/appointments/reschedule-appointment/${appointmentId}`, data),
    cancelAppointment: (appointmentId) => axiosClient.delete(`/appointments/${appointmentId}`),
    submitDiagnosis: (appointmentId, data) => axiosClient.post(`/appointments/submit-diagnosis/${appointmentId}`, data),
    getAppoinmentDetails: (appointmentId) =>axiosClient.get(`/appointments/get-appointment-details/${appointmentId}`),
    getDoctorsPatients: (doctorId, date = formatLocalDateISO(new Date()),page = 0, size = 20) => axiosClient.get(`/appointments/get-doctor-patients/${doctorId}`, {params: {date, page, size}})
}

function formatLocalDateISO(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDay()).padStart(2, '0')
    return `${year}-${month}-${day}`
}