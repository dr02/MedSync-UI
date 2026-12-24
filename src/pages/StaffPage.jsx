import { useEffect, useState } from "react";
import { staffApi } from "../api/staffApi";
import AlertBanner from "../components/AlertBanner";
import LoadingSpinner from "../components/LoadingSpinner";

const INITIAL_STAFF_FORM = {
  firstName: "",
  lastName: "",
  phoneNumber: "",
  role: "",
  gender: "",
  email: "",
  dateOfJoining: "",
  experienceInYears: 0,
  specialization: "",
  staffType: "",
  staffAddress: {
    landmark: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
  },
};

const SPECIALIZATIONS = [
  "GENERAL_PHYSICIAN",
  "CARDIOLOGIST",
  "ENT_SPECIALIST",
  "DENTIST",
  "PULMONOLOGIST",
  "RECEPTIONIST",
  "GASTROENTEROLOGIST",
  "PEDIATRICIAN",
  "GYNECOLOGIST",
  "OTHERS",
];

const StaffPage = () => {
  const [staff, setStaff] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  const [formData, setFormData] = useState(INITIAL_STAFF_FORM);
  const [editingStaffId, setEditingStaffId] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [leaveDate, setLeaveDate] = useState("");

  const handleApiError = (error) => {
    setAlert({
      type: error.status === 409 ? "conflict" : "error",
      message: error.message,
      traceId: error.traceId,
    });
  };

  const searchStaffByName = async (name) => {
    setLoading(true);
    try {
      const response = await staffApi.searchStaffByName(name);
      setStaff(response.data?.content || []);
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const getStaff = async () => {
    setLoading(true);
    try {
      const response = await staffApi.getAllStaff();
      setStaff(response?.data?.content || []);
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);
    try {
      let response;
      if (editingStaffId) {
        response = await staffApi.updateStaff(editingStaffId, {
          ...formData,
          experienceInYears: Number(formData.experienceInYears),
        });
      } else {
        response = await staffApi.registerStaff({
          ...formData,
          experienceInYears: Number(formData.experienceInYears),
        });
      }
      const data = response?.data;
      setAlert({
        type: "success",
        message: editingStaffId
          ? `Staff ${data.staffId} updated successfully`
          : `Staff registered successfully ${data.staffId}`,
      });
      setFormData(INITIAL_STAFF_FORM);
      editingStaffId && setEditingStaffId(null);
      getStaff();
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (staff) => {
    setEditingStaffId(staff.staffId);
    setFormData({
      firstName: staff.firstName ?? "",
      lastName: staff.lastName ?? "",
      phoneNumber: staff.phoneNumber ?? "",
      role: staff.role ?? "DOCTOR",
      gender: staff.gender ?? "MALE",
      email: staff.email ?? "",
      dateOfJoining: staff.dateOfJoining ?? "",
      experienceInYears: staff.experienceInYears ?? 0,
      specialization: staff.specialization ?? "GENERAL_PHYSICIAN",
      staffType: staff.staffType ?? "DOCTOR",
      staffAddress: {
        landmark: staff.staffAddress?.landmark ?? "",
        city: staff.staffAddress?.city ?? "",
        state: staff.staffAddress?.state ?? "",
        country: staff.staffAddress?.country ?? "India",
        pincode: staff.staffAddress?.pincode ?? "",
      },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResign = async (id) => {
    if (!window.confirm(`Resign this staff #${id}?`)) return;
    setSubmitting(true);
    try {
      const response = await staffApi.resignStaff(id);
      setAlert({
        type: "success",
        message: response?.data || "Staff user resigned successfully",
      });
      getStaff();
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const loadUnavailableDates = async (staffId) => {
    try {
      const unavailableDatesResponse =
        await staffApi.getUnavailableDates(staffId);
      setUnavailableDates(unavailableDatesResponse?.data || []);
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      staffAddress: {
        ...prev.staffAddress,
        [name]: value,
      },
    }));
  };

  const handleOpenSchedule = (doctor) => {
    setSelectedDoctor(doctor);
    setLeaveDate("");
    loadUnavailableDates(doctor.staffId);
  };

  const handleMarkUnavailable = async (e) => {
    e.preventDefault();
    if (!leaveDate) return;
    setSubmitting(true);
    setAlert(null);
    try {
      const scheduledResponse = await staffApi.markUnavailable(
        selectedDoctor.staffId,
        [leaveDate],
      );
      setAlert({
        type: "success",
        message: `Marked ${scheduledResponse?.data} as unavailable for Dr. ${selectedDoctor.firstName}`,
      });
      setLeaveDate("");
      loadUnavailableDates(selectedDoctor.staffId);
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAvailability = async (date) => {
    setSubmitting(true);
    setAlert(null);
    try {
      await staffApi.markAvailable(selectedDoctor.staffId, [date]);
      setAlert({
        type: "success",
        message: `Dr. ${selectedDoctor.firstName} marked available on ${date}`,
      });
      loadUnavailableDates(selectedDoctor.staffId);
    } catch (error) {
      handleApiError(error);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (typeof searchName === "string" && searchName?.trim().length !== 0) {
      const timer = setTimeout(() => {
        searchStaffByName(searchName);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        getStaff();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [searchName]);

  return (
    <div className="space-y-6">
      {loading && <LoadingSpinner />}
      <AlertBanner alert={alert} onClose={() => setAlert(null)} />
      <div>
        <label>Search </label>
        <input
          type="text"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          style={{ padding: "10px" }}
        />
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <form onSubmit={handleSubmit}>
          <h3>
            {editingStaffId
              ? `Edit Staff (${editingStaffId})`
              : "Register New Staff"}
          </h3>

          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName ?? ""}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName ?? ""}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email ?? ""}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phoneNumber"
            placeholder="Phone Number (10-20 chars)"
            value={formData.phoneNumber ?? ""}
            onChange={handleChange}
            minLength={10}
            maxLength={20}
            required
          />

          <select
            name="gender"
            value={formData.gender ?? ""}
            onChange={handleChange}
            required
          >
            <option value="">--Please choose a gender--</option>
            <option value="MALE">MALE</option>
            <option value="FEMALE">FEMALE</option>
            <option value="OTHER">OTHER</option>
          </select>

          <select
            name="role"
            value={formData.role ?? ""}
            onChange={handleChange}
            required
          >
            <option value="">--Please select an option--</option>
            <option value="DOCTOR">DOCTOR</option>
            <option value="ADMIN">ADMIN</option>
            <option value="RECEPTIONIST">RECEPTIONIST</option>
            <option value="NURSE">NURSE</option>
          </select>

          <select
            name="staffType"
            value={formData.staffType ?? ""}
            onChange={handleChange}
            required
          >
            <option value="">--Please select an option--</option>
            <option value="DOCTOR">DOCTOR</option>
            <option value="NON_DOCTOR">NON_DOCTOR</option>
          </select>

          <select
            name="specialization"
            value={formData.specialization ?? ""}
            onChange={handleChange}
            required
          >
            <option value="">--Please select an option--</option>
            {SPECIALIZATIONS.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>

          <input
            type="date"
            name="dateOfJoining"
            value={formData.dateOfJoining ?? ""}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="experienceInYears"
            placeholder="Experience (Years)"
            min={0}
            value={formData.experienceInYears ?? 0}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="landmark"
            placeholder="Landmark"
            value={formData.staffAddress?.landmark ?? ""}
            onChange={handleAddressChange}
            required
          />

          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.staffAddress?.city ?? ""}
            onChange={handleAddressChange}
            required
          />

          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.staffAddress?.state ?? ""}
            onChange={handleAddressChange}
            required
          />

          <input
            type="text"
            name="country"
            placeholder="Country"
            value={formData.staffAddress?.country ?? ""}
            onChange={handleAddressChange}
            required
          />

          <input
            type="text"
            name="pincode"
            placeholder="Pincode"
            value={formData.staffAddress?.pincode ?? ""}
            onChange={handleAddressChange}
            required
          />

          <button type="submit" disabled={submitting}>
            {editingStaffId ? "Update Staff" : "Register Staff"}
          </button>

          {editingStaffId && (
            <button
              type="button"
              onClick={() => {
                setEditingStaffId(null);
                setFormData(INITIAL_STAFF_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <table>
        <thead>
          <tr>
            <th>Id</th>
            <th>Name & Contact Details</th>
            <th>Role & Department</th>
            <th>Gender</th>
            <th>Address</th>
            <th>Date Of Joining & Total Experience (In Years)</th>
            <th>Status</th>
            <th>Can Login?</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((s) => (
            <tr key={s.staffId}>
              <td>{s.staffId}</td>
              <td>
                {s.firstName} {s.lastName} <br /> {s.email} <br />{" "}
                {s.phoneNumber}
              </td>
              <td>
                {s.staffType} {s.specialization} ({s.role})
              </td>
              <td>{s.gender}</td>
              <td>
                {s.staffAddress
                  ? Object.values(s.staffAddress).filter(Boolean).join(", ")
                  : "No address provided"}
              </td>
              <td>
                (Joined: {s.dateOfJoining || "N/A"}), {s.experienceInYears} yrs
              </td>
              <td>{s.employeeActive ? "Active" : "Inactive"}</td>
              <td>{s.canLogin ? "Yes" : "No"}</td>
              <td>
                <button onClick={() => handleEditClick(s)}>Edit Staff</button>
                {s.employeeActive && (
                  <button onClick={() => handleResign(s.staffId)}>
                    Resign
                  </button>
                )}
                {s.staffType === "DOCTOR" && (
                  <button onClick={() => handleOpenSchedule(s)}>
                    Manage Leave(s)
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedDoctor && (
        <div
          style={{
            marginTop: "24px",
            padding: "16px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h3>
              Leave Schedule — Dr. {selectedDoctor.firstName}{" "}
              {selectedDoctor.lastName} ({selectedDoctor.staffId})
            </h3>
            <button type="button" onClick={() => setSelectedDoctor(null)}>
              Close
            </button>
          </div>

          <form
            onSubmit={handleMarkUnavailable}
            style={{ marginBottom: "16px", display: "flex", gap: "8px" }}
          >
            <input
              type="date"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              required
            />
            <button type="submit" disabled={submitting}>
              Mark Unavailable
            </button>
          </form>

          <h4>Upcoming Unavailable Dates</h4>
          {unavailableDates.length === 0 ? (
            <p>No unavailable dates scheduled.</p>
          ) : (
            <ul>
              {unavailableDates.map((date) => (
                <li key={date} style={{ marginBottom: "6px" }}>
                  {date}{" "}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleMarkAvailability(date)}
                  >
                    Remove Leave
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default StaffPage;
