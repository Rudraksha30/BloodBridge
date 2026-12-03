import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();

  const userData = JSON.parse(
    localStorage.getItem("bloodbridge-user") || "null",
  );

  function handleLogout() {
    localStorage.removeItem("bloodbridge-token");
    localStorage.removeItem("bloodbridge-user");

    navigate("/login");
  }

  return (
    <div className="dashboard-page">
      <h1>Admin Dashboard</h1>

      <p>Welcome, {userData?.fullName || "Administrator"}!</p>

      <p>Welcome to the BloodBridge administration panel.</p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default AdminDashboard;
