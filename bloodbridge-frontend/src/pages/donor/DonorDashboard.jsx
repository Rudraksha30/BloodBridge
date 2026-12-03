import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getDonorProfile,
  updateDonorAvailability,
} from "../../services/donorService";

function DonorDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getDonorProfile();
        setProfile(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to load donor profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("bloodbridge-token");
    localStorage.removeItem("bloodbridge-user");
    navigate("/login");
  };

  const handleAvailabilityChange = async (newStatus) => {
    setUpdatingAvailability(true);
    setAvailabilityMessage("");
    setError("");

    try {
      const updatedProfile = await updateDonorAvailability(newStatus);

      setProfile(updatedProfile);

      setAvailabilityMessage(`Your availability is now ${newStatus}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to update availability. Please try again.",
      );
    } finally {
      setUpdatingAvailability(false);
    }
  };

  const formatHeight = (heightCm) => {
    if (!heightCm) return "Not provided";

    const totalInches = Math.round(heightCm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;

    return `${feet} ft ${inches} in`;
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="dashboard-page">
        <h1>Donor Dashboard</h1>
        <p className="form-error">{error}</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  const location = [
    profile.localityName,
    profile.cityName,
    profile.stateName,
    profile.countryName,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="dashboard-page">
      <h1>Donor Dashboard</h1>

      <h2>Welcome, {profile.fullName}!</h2>

      <h3>My Profile</h3>

      <p>
        <strong>Email:</strong> {profile.email}
      </p>
      <p>
        <strong>Phone:</strong> {profile.phoneNumber || "Not provided"}
      </p>
      <p>
        <strong>Date of Birth:</strong> {profile.dateOfBirth || "Not provided"}
      </p>
      <p>
        <strong>Blood Group:</strong> {profile.bloodGroup}
      </p>
      <p>
        <strong>Weight:</strong>{" "}
        {profile.weightKg ? `${profile.weightKg} kg` : "Not provided"}
      </p>
      <p>
        <strong>Height:</strong> {formatHeight(profile.heightCm)}
      </p>
      <p>
        <strong>Location:</strong> {location || "Not provided"}
      </p>
      <p>
        <strong>Pincode:</strong> {profile.pincode || "Not provided"}
      </p>

      <h3>Donor Information</h3>

      <p>
        <strong>Availability:</strong> {profile.availabilityStatus || "Not set"}
      </p>

      <div className="availability-actions">
        <button
          onClick={() => handleAvailabilityChange("AVAILABLE")}
          disabled={
            updatingAvailability || profile.availabilityStatus === "AVAILABLE"
          }
        >
          Available
        </button>

        <button
          onClick={() => handleAvailabilityChange("UNAVAILABLE")}
          disabled={
            updatingAvailability || profile.availabilityStatus === "UNAVAILABLE"
          }
        >
          Unavailable
        </button>
      </div>

      {updatingAvailability && <p>Updating availability...</p>}

      {availabilityMessage && <p>{availabilityMessage}</p>}

      {error && <p className="form-error">{error}</p>}

      <p>
        <strong>Reliability Score:</strong> {profile.reliabilityScore ?? 100}
      </p>

      <p>
        <strong>Last Donation:</strong>{" "}
        {profile.lastDonationDate || "No donation recorded"}
      </p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default DonorDashboard;
