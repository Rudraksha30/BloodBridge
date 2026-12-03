import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getHospitalProfile } from "../../services/hospitalService";

import CreateBloodRequest from "../../components/hospital/CreateBloodRequest";
import MyBloodRequests from "../../components/hospital/MyBloodRequests";

import "../../styles/HospitalDashboard.css";

function HospitalDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHospitalProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getHospitalProfile();
        setHospital(result);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load hospital profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadHospitalProfile();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="hospital-dashboard">
        <p>Loading hospital dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="hospital-dashboard">
        <h1>Hospital Dashboard</h1>
        <p className="hospital-error">{error}</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  const isVerified = hospital?.verificationStatus === "VERIFIED";

  return (
    <div className="hospital-dashboard">
      <header className="hospital-dashboard-header">
        <div>
          <h1>Hospital Dashboard</h1>
          <p>Welcome, {user?.fullName}!</p>
        </div>

        <button onClick={handleLogout} className="hospital-logout">
          Logout
        </button>
      </header>

      <section className="hospital-verification-card">
        <h2>Hospital Verification</h2>

        <p>
          Account Status:{" "}
          <strong className={isVerified ? "status-verified" : "status-pending"}>
            {hospital?.verificationStatus}
          </strong>
        </p>

        {isVerified ? (
          <p>
            Your hospital is verified. You can proceed with creating blood
            requests.
          </p>
        ) : (
          <p>
            Your hospital account is awaiting admin verification. You cannot
            create blood requests until verification is complete.
          </p>
        )}
      </section>

      <section className="hospital-profile-card">
        <h2>Hospital Profile</h2>

        <div className="hospital-profile-grid">
          <div>
            <span>Hospital Name</span>
            <strong>{hospital?.hospitalName || "Not available"}</strong>
          </div>

          <div>
            <span>Hospital Type</span>
            <strong>{hospital?.hospitalType || "Not provided"}</strong>
          </div>

          <div>
            <span>Registration Number</span>
            <strong>{hospital?.registrationNumber || "Not available"}</strong>
          </div>

          <div>
            <span>Registration Authority</span>
            <strong>{hospital?.registrationAuthority || "Not provided"}</strong>
          </div>

          <div>
            <span>Official Email</span>
            <strong>{hospital?.officialEmail || "Not provided"}</strong>
          </div>

          <div>
            <span>Address</span>
            <strong>{hospital?.address || "Not provided"}</strong>
          </div>

          <div>
            <span>Locality</span>
            <strong>{hospital?.localityName || "Not provided"}</strong>
          </div>

          <div>
            <span>City</span>
            <strong>{hospital?.cityName || "Not provided"}</strong>
          </div>

          <div>
            <span>State</span>
            <strong>{hospital?.stateName || "Not provided"}</strong>
          </div>

          <div>
            <span>Pincode</span>
            <strong>{hospital?.pincode || "Not provided"}</strong>
          </div>
        </div>
      </section>

      {isVerified && (
        <>
          <CreateBloodRequest />
          <MyBloodRequests />
        </>
      )}

      {!isVerified && (
        <section className="hospital-request-card">
          <h2>Blood Requests</h2>
          <p>
            Blood request management will become available after admin
            verification.
          </p>
        </section>
      )}
    </div>
  );
}

export default HospitalDashboard;
