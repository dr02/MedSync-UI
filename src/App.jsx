import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoutes";
import LoginPage from "./pages/LoginPage";
import BedDashboard from "./pages/BedDashboard";
import Layout from "./components/Layout";
import PatientsPage from "./pages/PatientsPage";
import StaffPage from "./pages/StaffPage";
import AppointmentPage from "./pages/AppointmentPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<BedDashboard />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/appointments" element={<AppointmentPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
