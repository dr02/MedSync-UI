import { useEffect, useState } from "react";
import { patientApi } from "../api/patientApi";

const INITIAL_FORM = {
  patientName: "",
  gender: "MALE",
  patientEmail: "",
  patientPhoneNumber: "",
  dateOfBirth: "",
  patientAddress: {
    doorNumber: "",
    landmark: "",
    country: "",
    city: "",
    state: "",
    pincode: "",
  },
};

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState();
  const [editingPatientId, setEditingPatientId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleApiError = (error) => {
    console.error(error);
    setAlert({
      type: "error",
      message: error.message,
      traceId: error.traceId,
    });
  };

  const handleEditClick = (patient) => {
    setEditingPatientId(patient.patientId);
    setFormData({
      patientName: patient.patientName || "",
      gender: patient.gender || "MALE",
      patientEmail: patient.patientEmail || "",
      patientPhoneNumber: patient.patientPhoneNumber || "",
      dateOfBirth: patient.dateOfBirth || "",
      patientAddress: {
        country: patient.patientAddress?.country || '',
        doorNumber: patient.patientAddress?.doorNumber || '',
        street: patient.patientAddress?.street || "",
        city: patient.patientAddress?.city || "",
        state: patient.patientAddress?.state || "",
        pincode: patient.patientAddress?.pincode || "",
        landmark: patient.patientAddress?.landmark,
      },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      patientAddress: {
        ...prev.patientAddress,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true)
    try {
      let response;
      if (editingPatientId) {
        response = await patientApi.updatePatient(editingPatientId, formData);
      } else {
        response = patientApi.registerPatient(formData);
      }
      const data = response?.data;
      setAlert({
        type: "success",
        message: editingPatientId
          ? `Patient with id ${data?.patientId} updated successfully`
          : `Patient with id ${data?.patientId} created successfully`,
      });
      loadPatients();
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false)
      setFormData(INITIAL_FORM);
      setEditingPatientId(null);
    }
  };

  const loadPatients = async () => {
    setLoading(true);
    try {
      const response = await patientApi.getAllPatients();
      setPatients(response?.data.content || []);
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientsByName = async (name) => {
    setLoading(true);
    try {
      const response = await patientApi.searchPatientByName(name);
      setPatients(response?.data?.content);
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchName && searchName.trim()) {
      const timer = setTimeout(() => {
        loadPatientsByName(searchName);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      loadPatients();
    }
  }, [searchName]);

  return (
    <div>
        <div>{loading && <p>Loading...</p>}</div>
        {alert && (
        <div>
          <strong>
            {alert.type === "conflict"
              ? "Conflict: "
              : alert.type === "error"
                ? "Error: "
                : ""}
          </strong>
          {alert.message}
          {alert.traceId && <span> (Trace ID: {alert.traceId})</span>}
        </div>
      )}
      <div>
        <input
          type="text"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{ padding: "10px" }}
        />
      </div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="patientName"
          placeholder="Full Name"
          value={formData.patientName}
          onChange={handleChange}
          minLength={3}
          maxLength={100}
          required
        />
        <select
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          required
        >
          <option value="MALE">MALE</option>
          <option value="FEMALE">FEMALE</option>
          <option value="OTHER">OTHER</option>
        </select>
        <input
          type="email"
          name="patientEmail"
          placeholder="Email"
          value={formData.patientEmail}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="patientPhoneNumber"
          placeholder="Phone Number"
          value={formData.patientPhoneNumber}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="dateOfBirth"
          value={formData.dateOfBirth}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="doorNumber"
          placeholder="Door Number"
          value={formData.patientAddress.doorNumber}
          onChange={handleAddressChange}
          required
        />
        <input
          type="text"
          name="landmark"
          placeholder="Landmark"
          value={formData.patientAddress.landmark}
          onChange={handleAddressChange}
          required
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={formData.patientAddress.city}
          onChange={handleAddressChange}
          required
        />

        <input
          type="text"
          name="state"
          placeholder="State"
          value={formData.patientAddress.state}
          onChange={handleAddressChange}
          required
        />

        <input
          type="text"
          name="pincode"
          placeholder="Zip / Pin Code"
          value={formData.patientAddress.pincode}
          onChange={handleAddressChange}
          required
        />

        <input
          type="text"
          name="country"
          placeholder="Country"
          value={formData.patientAddress.country}
          onChange={handleAddressChange}
          required
        />
        <button type="submit" disabled={submitting}>
          {editingPatientId ? "Update Patient" : "Create New Patient"}
        </button>
        {editingPatientId && (
          <button
            type="button"
            onClick={() => {
              setEditingPatientId(null);
              setFormData(INITIAL_FORM);
            }}
          >
            Cancel
          </button>
        )}
      </form>
      <table>
        <thead>
          <tr>
            <th>Id</th>
            <th>Patient Name</th>
            <th>Patient Email</th>
            <th>Phone Number</th>
            <th>Date Of Birth</th>
            <th>Gender</th>
            <th>Address</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient.patientId}>
                <td>{patient.patientId}</td>
              <td>{patient.patientName}</td>
              <td>{patient.patientEmail}</td>
              <td>{patient.patientPhoneNumber}</td>
              <td>{patient.dateOfBirth}</td>
              <td>{patient.gender}</td>
              <td>
                {patient.patientAddress
                  ? Object.values(patient.patientAddress)
                      .filter(Boolean)
                      .join(", ")
                  : "No address provided"}
              </td>
              <td>
                <button onClick={() => handleEditClick(patient)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientsPage;
