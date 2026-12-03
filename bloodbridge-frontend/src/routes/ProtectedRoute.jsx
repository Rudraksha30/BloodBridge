import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRole }) {
  const token = localStorage.getItem("bloodbridge-token");

  const userData = JSON.parse(
    localStorage.getItem("bloodbridge-user") || "null",
  );

  // Redirect users who are not logged in.
  if (!token || !userData) {
    return <Navigate to="/login" replace />;
  }

  // Prevent users from accessing another role's dashboard.
  if (userData.role !== allowedRole) {
    switch (userData.role) {
      case "DONOR":
        return <Navigate to="/donor/dashboard" replace />;

      case "HOSPITAL":
        return <Navigate to="/hospital/dashboard" replace />;

      case "ADMIN":
        return <Navigate to="/admin/dashboard" replace />;

      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Outlet />;
}

export default ProtectedRoute;
