import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { testHospitalAccess } from "../../services/hospitalService";

function HospitalDashboard() {
  const navigate = useNavigate();

  const [apiMessage, setApiMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("bloodbridge-user") || "null");

  const handleApiTest = async () => {
    setLoading(true);
    setApiMessage("");
    setError("");

    try {
      const result = await testHospitalAccess();
      setApiMessage(result);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to access the hospital API.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("bloodbridge-token");
    localStorage.removeItem("bloodbridge-user");
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <h1>Hospital Dashboard</h1>

      <p>Welcome, {user?.fullName}!</p>

      <p>
        Your hospital account must be verified before creating blood requests.
      </p>

      <button onClick={handleApiTest} disabled={loading}>
        {loading ? "Testing..." : "Test Protected API"}
      </button>

      {apiMessage && <p>{apiMessage}</p>}
      {error && <p className="form-error">{error}</p>}

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default HospitalDashboard;
