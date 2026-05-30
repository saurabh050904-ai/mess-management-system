import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout       from "./components/Layout";
import LoginPage    from "./pages/LoginPage";
import ScannerPage  from "./pages/ScannerPage";
import StudentsPage from "./pages/StudentsPage";
import AttendancePage from "./pages/AttendancePage";
import DashboardPage from "./pages/DashboardPage";
import AdminPage    from "./pages/AdminPage";
import "./styles/global.css";

// Protected route wrapper
function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted">Loading…</div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/scanner" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }>
            <Route index element={<Navigate to="/scanner" replace />} />

            <Route path="scanner" element={
              <PrivateRoute>
                <ScannerPage />
              </PrivateRoute>
            } />

            <Route path="students" element={
              <PrivateRoute roles={["admin","warden"]}>
                <StudentsPage />
              </PrivateRoute>
            } />

            <Route path="attendance" element={
              <PrivateRoute>
                <AttendancePage />
              </PrivateRoute>
            } />

            <Route path="dashboard" element={
              <PrivateRoute roles={["admin","warden"]}>
                <DashboardPage />
              </PrivateRoute>
            } />

            <Route path="admin" element={
              <PrivateRoute roles={["admin"]}>
                <AdminPage />
              </PrivateRoute>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/scanner" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
