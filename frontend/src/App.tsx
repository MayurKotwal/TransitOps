import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { AppLayout } from "@/layouts/AppLayout";
import { LoginPage } from "@/pages/LoginPage";
import { SignupPage } from "@/pages/SignupPage";
import { UnauthorizedPage } from "@/pages/UnauthorizedPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { VehiclesPage } from "@/pages/VehiclesPage";
import { DriversPage } from "@/pages/DriversPage";
import { TripsPage } from "@/pages/TripsPage";
import { MaintenancePage } from "@/pages/MaintenancePage";
import { FuelExpensePage } from "@/pages/FuelExpensePage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { UsersPage } from "@/pages/UsersPage";

const ADMIN = ["Admin"];
const FLEET = ["Admin", "Fleet Manager"];
const DRIVERS_ACCESS = ["Admin", "Safety Officer"];
const TRIPS_ACCESS = ["Admin", "Driver"];
const FINANCE = ["Admin", "Financial Analyst"];
const REPORTS_ACCESS = ["Admin", "Fleet Manager", "Safety Officer", "Financial Analyst"];

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/403" element={<UnauthorizedPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route element={<ProtectedRoute roles={FLEET} />}>
                <Route path="/vehicles" element={<VehiclesPage />} />
                <Route path="/maintenance" element={<MaintenancePage />} />
              </Route>
              <Route element={<ProtectedRoute roles={DRIVERS_ACCESS} />}>
                <Route path="/drivers" element={<DriversPage />} />
              </Route>
              <Route element={<ProtectedRoute roles={TRIPS_ACCESS} />}>
                <Route path="/trips" element={<TripsPage />} />
              </Route>
              <Route element={<ProtectedRoute roles={FINANCE} />}>
                <Route path="/fuel-expenses" element={<FuelExpensePage />} />
              </Route>
              <Route element={<ProtectedRoute roles={REPORTS_ACCESS} />}>
                <Route path="/reports" element={<ReportsPage />} />
              </Route>
              <Route element={<ProtectedRoute roles={ADMIN} />}>
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
