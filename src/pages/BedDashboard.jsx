import { useEffect, useState } from "react";
import { bedApi } from "../api/bedApi";

const BedDashboard = () => {

  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [newRooms, setNewRooms] = useState({
    roomNumber: "",
    roomType: "",
    roomCapacity: "",
  });
  const [newBeds, setNewBeds] = useState({
    bedNumber: "",
    roomNumber: "",
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [bedResponse, roomResponse] = await Promise.all([
        bedApi.getAllBeds(0, 50),
        bedApi.getAllRooms(0, 20),
      ]);
      setRooms(roomResponse.data?.content || []);
      setBeds(bedResponse.data?.content || []);
    } catch (error) {
      console.error(`Error when fetching bed dashboard ${error}`);
      setAlert({
        type: "error",
        message: error.message,
        traceId: error.traceId,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleRoomCreation = async (e) => {
    e.preventDefault();
    setAlert(null);
    try {
      await bedApi.addNewRoom({
        roomNumber: Number(newRooms.roomNumber),
        roomCapacity: Number(newRooms.roomCapacity),
        roomType: newRooms.roomType,
      });
      setAlert("New room added");
      setNewRooms({
        roomNumber: "",
        roomType: "General Ward",
        roomCapacity: "",
      });
      loadDashboard();
    } catch (error) {
      console.log(error);
      setAlert({
        type: "Error",
        message: error.message,
        traceId: error.traceId,
      });
    }
  };

  const handleAddBed = async (e) => {
    e.preventDefault();
    try {
      const response = await bedApi.addNewBedToRoom({
        bedNumber: Number(newBeds.bedNumber),
        roomNumber: Number(newBeds.roomNumber),
        isOccupied: Boolean(false),
      });
      setAlert(response.data);
      setNewBeds({
        bedNumber: "",
        roomNumber: "",
      });
      loadDashboard();
    } catch (error) {
      console.error(`Adding new bed error: ${error}`);
      setAlert({
        type: "error",
        message: error.message,
        traceId: error.traceId,
      });
    }
  };

  const handleErrorApi = (error) => {
    if (error.isConflict) {
      setAlert({
        type: "conflict",
        message: error.message,
        traceId: error.traceId,
      });
      loadDashboard();
    } else {
      setAlert({
        type: "error",
        message: error.message,
        traceId: error.traceId,
      });
    }
  };

  const handleAssignBed = async (bed) => {
    try {
      const response = await bedApi.assignBedToPatient(
        bed.bedNumber,
        "20261209000001",
      );
      const responseData = response.data;
      setAlert({
        type: "success",
        message: responseData,
      });
      loadDashboard();
    } catch (error) {
      console.error("Assigning bed flow: ", error);
      handleErrorApi(error);
    }
  };

  const handleVacantBed = async (bed) => {
    if (!window.confirm(`Vacate Bed #${bed.bedNumber}?`)) return;
    try {
      const response = await bedApi.vacateBed(bed.roomNumber, bed.bedNumber);
      const data = response.data;
      setAlert({
        type: "success",
        message: `Room ${data.roomNumber} with Bed ${data.bedNumber} is vacated`,
      });
    } catch (error) {
      console.error("Vacating bed flow: ", error);
      handleErrorApi(error);
    }
  };

  const handleDeleteBed = async (bed) => {
    if (!window.confirm(`Delete Bed #${bed.bedNumber}?`)) return;
    try {
      const response = await bedApi.deleteBed(bed.roomNumber, bed.bedNumber);
      const data = response.data;
      setAlert({
        type: "success",
        message: `Bed ${data.bedNumber} is deleted from Room ${data.roomNumber}`,
      });
    } catch (error) {
      handleErrorApi(error);
    }
  };

  return (
    <div style={{ margin: "10px" }}>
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

      <form onSubmit={handleRoomCreation}>
        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Room Number
          </label>
          <input
            type="number"
            value={newRooms?.roomNumber}
            onChange={(e) =>
              setNewRooms((prevData) => ({
                ...prevData,
                roomNumber: e.target.value,
              }))
            }
            required
            style={{ width: "20%", padding: "8px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label
            style={{ display: "block", marginBottom: "4px" }}
            htmlFor="room-type-options"
          >
            Room Type
          </label>
          <select
            id="room-type-options"
            value={newRooms?.roomType}
            onChange={(e) =>
              setNewRooms((prevData) => ({
                ...prevData,
                roomType: e.target.value,
              }))
            }
          >
            <option value={""}>--Please choose an option--</option>
            <option value={"ICU"}>ICU</option>
            <option value={"General Ward"}>General Ward</option>
            <option value={"Emergency"}>Emergency</option>
            <option value={"Private"}>Private Room</option>
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Room Capacity
          </label>
          <input
            type="number"
            value={newRooms?.roomCapacity}
            onChange={(e) =>
              setNewRooms((prevData) => ({
                ...prevData,
                roomCapacity: e.target.value,
              }))
            }
            required
            style={{ width: "20%", padding: "8px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <button
            type="submit"
            style={{ width: "20%", padding: "10px", cursor: "pointer" }}
          >
            Add Room
          </button>
        </div>
      </form>

      <hr />

      <form onSubmit={handleAddBed}>
        <div style={{ marginBottom: "12px" }}>
          <select
            value={newBeds.roomNumber}
            onChange={(e) =>
              setNewBeds({ ...newBeds, roomNumber: e.target.value })
            }
          >
            <option value={""}>Select Room</option>
            {rooms.map((room) => (
              <option key={`room-${room.roomNumber}`} value={room.roomNumber}>
                Room #{room.roomNumber} ({room.roomType})
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>
            Bed Number
          </label>
          <input
            type="number"
            value={newBeds.bedNumber}
            onChange={(e) =>
              setNewBeds({ ...newBeds, bedNumber: e.target.value })
            }
            required
            style={{
              width: "20%",
              padding: "8px",
              boxSizing: "border-box",
            }}
            disabled={newBeds?.roomNumber === ""}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <button type="submit">Add New bed</button>
        </div>
      </form>

      {loading ? (<h4>Loading...</h4>) :rooms.map((room) => {
        const roomBeds = beds.filter(
          (bed) => bed.roomNumber === room.roomNumber,
        );

        return (
          <div
            key={room.roomNumber}
            style={{
              border: "1px solid #ccc",
              padding: "12px",
              marginBottom: "12px",
            }}
          >
            <h3>
              Room #{room.roomNumber} ({room.roomType})
            </h3>
            <p>
              Capacity: {roomBeds.length} / {room.roomCapacity}
            </p>

            {roomBeds.length === 0 ? (
              <p>No beds in this room yet.</p>
            ) : (
              roomBeds.map((bed) => (
                <div key={bed.bedNumber}>
                  Bed #{bed.bedNumber} — {bed.occupied ? "Occupied" : "Vacant"}
                  {!bed.occupied ? (
                    <button onClick={() => handleAssignBed(bed)}>
                      Assign Bed
                    </button>
                  ) : (
                    <button onClick={() => handleVacantBed(bed)}>
                      Vacant Bed
                    </button>
                  )}
                  <button onClick={() => handleDeleteBed(bed)}>
                    Delete Bed
                  </button>
                </div>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
};
export default BedDashboard;
