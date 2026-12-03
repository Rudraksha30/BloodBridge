import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole }) {
  const { user, isAuthenticated } = useAuth();

  // Redirect users who are not logged in.
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Prevent access to another role's dashboard.
  if (user.role !== allowedRole) {
    switch (user.role) {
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
