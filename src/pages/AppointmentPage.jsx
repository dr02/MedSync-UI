import { useEffect, useState } from "react";
import { patientApi } from "../api/patientApi";
import { staffApi } from "../api/staffApi";
import { appointmentApi } from "../api/appointmentApi";
import AlertBanner from "../components/AlertBanner";
import LoadingSpinner from "../components/LoadingSpinner";

const INITIAL_BOOK_FORM = {
  patientId: "",
  doctorId: "",
  appointmentDate: "",
  startTime: "",
  endTime: "",
  reasonForVisit: "",
  notes: "",
};

const INITIAL_RESCHEDULE_FORM = {
  newDate: "",
  startTime: "",
  endTime: "",
};

const INITIAL_DIAGNOSIS_FORM = {
  diagonsisSummary: "",
  prescription: "",
  medicines: "",
  notesForReceptionist: "",
  followUpSuggestion: "",
};

const AppointmentPage = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterDoctorId, setFilterDoctorId] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [bookFormData, setBookFormData] = useState(INITIAL_BOOK_FORM);
  const [rescheduleFormData, setRescheduleFormData] = useState(
    INITIAL_RESCHEDULE_FORM,
  );
  const [diagnosisFormData, setDiagnosisFormData] = useState(
    INITIAL_DIAGNOSIS_FORM,
  );
  const [reschedulingApp, setReschedulingApp] = useState(null);
  const [diagnosisApp, setDiagnosisApp] = useState(null);

  const handleApiError = (error) => {
    setAlert({
      type: error.status === 409 ? "conflict" : "error",
      message: error.message || "error",
      traceId: error.traceId || "N/A",
    });
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setAlert(null);
    setSubmitting(true);
    try {
      const response = await appointmentApi.bookAppointment(bookFormData);
      const appointmentResponse = response?.data;
      setAlert({
        type: "success",
        message: `Appointment ${appointmentResponse.appointmentId} booked successfully for patient ${appointmentResponse.patientName} with doctor ${appointmentResponse.doctorName} on ${appointmentResponse.appointmentDate}`,
      });
      if (bookFormData.appointmentDate !== selectedDate)
        setSelectedDate(bookFormData.appointmentDate);
      else loadFilteredAppointmentsData();
      setBookFormData(INITIAL_BOOK_FORM);
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const loadFilteredAppointmentsData = async () => {
    setLoading(true);
    try {
      let response;
      if (
        filterDoctorId === null ||
        filterDoctorId === undefined ||
        filterDoctorId === ""
      ) {
        response = await appointmentApi.getAppointmentsByDate(selectedDate);
      } else {
        response = await appointmentApi.getAppointmentsByDoctorIdAndDate(
          filterDoctorId,
          selectedDate,
        );
      }
      setAppointments(response?.data?.content || []);
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookChange = (e) => {
    setBookFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRescheduleFormDataChange = (e) => {
    setRescheduleFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleDiagnosisFormDataChange = (e) => {
    setDiagnosisFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRescheduleAppointment = async (e, appointmentId) => {
    if (!window.confirm(`Reschedule this appointment #${appointmentId}?`))
      return;
    setAlert(null);
    e.preventDefault();
    try {
      const response = await appointmentApi.rescheduleAppointment(
        appointmentId,
        rescheduleFormData,
      );
      setAlert({
        type: "success",
        message: `Rescheduled appointment ${response?.data.appointmentId} on ${response?.data.appointmentDate}`,
      });
    } catch (error) {
      handleApiError(error);
    } finally {
      setRescheduleFormData(INITIAL_RESCHEDULE_FORM);
      setReschedulingApp(null);
      loadFilteredAppointmentsData();
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    setAlert(null);
    if (!window.confirm(`Cancel this appointment #${appointmentId}?`)) return;
    try {
      const response = await appointmentApi.cancelAppointment(appointmentId);
      setAlert({
        type: "success",
        message: response?.data || "Canceled appointment successfully",
      });
      loadFilteredAppointmentsData();
    } catch (error) {
      handleApiError(error);
    }
  };
  const handleDiagnosis = async (e, diagnosisApp) => {
    e.preventDefault()
    setAlert(null)
    try {
      const response = await appointmentApi.submitDiagnosis(diagnosisApp, diagnosisFormData)
      setAlert({
        type: 'success',
        message: `Diagnosis added successfully ${response?.data?.appointmentId}`,
      })
      loadFilteredAppointmentsData()
    } catch(error) {
      handleApiError(error)
    } finally {
      setDiagnosisFormData(INITIAL_DIAGNOSIS_FORM)
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [patientsRes, staffRes] = await Promise.all([
          patientApi.getAllPatients(0, 50),
          staffApi.getAllStaff(0, 50),
        ]);
        setPatients(patientsRes?.data?.content || []);
        const allStaff = staffRes?.data?.content || [];
        setDoctors(allStaff.filter((s) => s.employeeActive && s.staffType === "DOCTOR"));
      } catch (error) {
        handleApiError(error);
      }
    };
    fetchDropdownData();
  }, []);

  useEffect(() => {
    loadFilteredAppointmentsData();
  }, [selectedDate, filterDoctorId]);

  return (
    <div className="space-y-6">
      {loading && <LoadingSpinner />}
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />
      <form onSubmit={handleBookAppointment}>
        <label htmlFor="patientId">Patient</label>
        <select
          name="patientId"
          id="patientId"
          required
          value={bookFormData.patientId}
          onChange={handleBookChange}
        >
          <option value="">--Select Patient--</option>
          {patients.map((patient) => (
            <option key={patient.patientId} value={patient.patientId}>
              {patient.patientName} #{patient.patientId}
            </option>
          ))}
        </select>
        <label htmlFor="doctorId">Doctor</label>
        <select
          name="doctorId"
          id="doctorId"
          value={bookFormData.doctorId}
          required
          onChange={handleBookChange}
        >
          <option value="">--Select Doctor--</option>
          {doctors.map((doctor) => (
            <option key={doctor.staffId} value={doctor.staffId}>
              {doctor.firstName} {doctor.lastName} #{doctor.staffId}
            </option>
          ))}
        </select>

        <input
          type="date"
          name="appointmentDate"
          value={bookFormData.appointmentDate}
          required
          onChange={handleBookChange}
        />
        <input
          type="time"
          name="startTime"
          required
          value={bookFormData.startTime}
          onChange={handleBookChange}
        />
        <input
          type="time"
          name="endTime"
          required
          value={bookFormData.endTime}
          onChange={handleBookChange}
        />
        <input
          type="text"
          name="notes"
          value={bookFormData.notes}
          onChange={handleBookChange}
        />
        <input
          type="text"
          name="reasonForVisit"
          value={bookFormData.reasonForVisit}
          onChange={handleBookChange}
        />

        <button type="submit" disabled={submitting}>
          Book Appointment
        </button>
      </form>

      <div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
        <select
          value={filterDoctorId}
          onChange={(e) => setFilterDoctorId(e.target.value)}
        >
          <option value="">All Doctors</option>
          {doctors.map((doctor) => (
            <option value={doctor.staffId} key={doctor.staffId}>
              #{doctor.staffId} {doctor.firstName} {doctor.lastName}
            </option>
          ))}
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Appointment Id</th>
            <th>Patient Name</th>
            <th>Doctor Name</th>
            <th>Appointment Date</th>
            <th>Appointment Time</th>
            <th>Reason For Visit</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment.appointmentId}>
              <td>{appointment.appointmentId}</td>
              <td>
                {appointment.patientName} ({appointment.patientId})
              </td>
              <td>
                {appointment.doctorName} ({appointment.doctorId})
              </td>
              <td>{appointment.appointmentDate}</td>
              <td>
                {appointment.startTime} - {appointment.endTime}
              </td>
              <td>{appointment.reasonForVisit}</td>
              <td>{appointment.status}</td>
              <td>
                <button
                  onClick={() => setDiagnosisApp(appointment.appointmentId)}
                >
                  Diagnosis
                </button>
                {appointment.status !== "CANCELLED" &&
                  appointment.appointmentDate >= new Date().toISOString().split("T")[0] && (
                    <div>
                      <button onClick={() => setReschedulingApp(appointment)}>
                        Reschedule
                      </button>
                      <button
                        onClick={() =>
                          handleCancelAppointment(appointment.appointmentId)
                        }
                      >
                        Cancel
                      </button>
                    </div>
                  )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {reschedulingApp && (
        <div>
          <form
            onSubmit={(e) =>
              handleRescheduleAppointment(e, reschedulingApp.appointmentId)
            }
          >
            <input
              type="date"
              name="newDate"
              required
              value={rescheduleFormData.newDate}
              onChange={handleRescheduleFormDataChange}
            />
            <input
              type="time"
              name="startTime"
              required
              value={rescheduleFormData.newStartTime}
              onChange={handleRescheduleFormDataChange}
            />
            <input
              type="time"
              name="endTime"
              required
              value={rescheduleFormData.newEndTime}
              onChange={handleRescheduleFormDataChange}
            />
            <button type="submit">Reschedule Appointment</button>
          </form>
        </div>
      )}
      {diagnosisApp && (
        <div>
          <form onSubmit={(e) => handleDiagnosis(e, diagnosisApp)}>
            <input
              type="text"
              name="diagonsisSummary"
              required
              value={diagnosisFormData.diagonsisSummary}
              onChange={handleDiagnosisFormDataChange}
            />
            <input
              type="text"
              name="medicines"
              value={diagnosisFormData.medicines}
              onChange={handleDiagnosisFormDataChange}
            />
            <input
              type="text"
              name="prescription"
              value={diagnosisFormData.prescription}
              onChange={handleDiagnosisFormDataChange}
            />
            <input
              type="text"
              name="notesForReceptionist"
              value={diagnosisFormData.notesForReceptionist}
              onChange={handleDiagnosisFormDataChange}
            />
            <input
              type="text"
              name="followUpSuggestion"
              value={diagnosisFormData.followUpSuggestion}
              onChange={handleDiagnosisFormDataChange}
            />
            <button type="submit">Submit Diagnosis</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AppointmentPage;
