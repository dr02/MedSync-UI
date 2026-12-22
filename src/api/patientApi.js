import axiosClient from './axiosClient';

export const patientApi = {
    getAllPatients: (page = 0, size = 25) => axiosClient.get("/patients/all-patients", { params: { page, size } }),
    registerPatient: (data) => axiosClient.post("/patients/register", data),
    updatePatient: (patientId, patientData) => axiosClient.put(`/patients/update/${patientId}`, patientData),
    getPatientById: (patientId) => axiosClient.get(`/patients/${patientId}`),
    searchPatientByName: (name, page = 0, size = 20) => axiosClient.get("/patients/search", { params: { name, page, size } })
}