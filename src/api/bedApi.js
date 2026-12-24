import axiosClient from './axiosClient'

export const bedApi = {
    getAllRooms: (page = 0, size = 20) => axiosClient.get("/rooms/get-all-rooms", {params: {page, size}}),
    addNewRoom: (roomData) => axiosClient.post("/rooms/add-room", roomData),
    updateRooms: (roomNumber, roomData) => axiosClient.put(`/rooms/update-rooms/${roomNumber}`, roomData),
    deleteRoom: (roomNumber) => axiosClient.delete(`/rooms/delete-rooms/${roomNumber}`),

    getAllBeds: (page = 0, size = 50) => axiosClient.get("/bed/get-all-beds", {params: {page, size}}),
    getBedsByRoom: (roomNumber, page = 0, size = 50) => axiosClient.get(`/bed/rooms/${roomNumber}`, {params: {page, size}}),
    getVacantBedsByRoom: (roomNumber, page = 0, size = 50) => axiosClient.get(`/bed/vacant/room/${roomNumber}`, {params: {page, size}}),
    addNewBedToRoom: (bedData) => axiosClient.post("/bed/add-bed", bedData),
    updateBedInRoom: (roomNumber, bedNumber, bedData) => axiosClient.put(`/bed/update-bed/${roomNumber}/${bedNumber}`, bedData),
    deleteBed: (roomNumber, bedNumber) => axiosClient.delete(`/bed/delete-bed/${roomNumber}/${bedNumber}`),
    assignBedToPatient: (bedNumber, patientId) => axiosClient.post(`/bed/assign-bed/${bedNumber}/${patientId}`),
    vacateBed: (roomNumber, bedNumber) => axiosClient.put(`/bed/vacate-bed/${roomNumber}/${bedNumber}`),
    getBedHistory: (bedNumber) => axiosClient.get(`/bed/bed-history/${bedNumber}`)
}