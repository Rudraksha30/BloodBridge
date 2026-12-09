import { useEffect, useState } from "react";

import {
  getDonorProfile,
  updateDonorAvailability,
} from "../../services/donorService";

import "../../styles/DonorDashboard.css";

function DonorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingAvailability, setUpdatingAvailability] = useState(false);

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

  const handleAvailabilityChange = async (newStatus) => {
    setUpdatingAvailability(true);
    setMessage("");
    setError("");

    try {
      const updatedProfile = await updateDonorAvailability(newStatus);
      setProfile(updatedProfile);
      setMessage(`Your availability is now ${newStatus}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to update availability.",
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
    return <div className="dashboard-page">Loading your profile...</div>;
  }

  if (error && !profile) {
    return (
      <div className="dashboard-page">
        <h1>My Profile</h1>
        <p className="form-error">{error}</p>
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
      <header className="donor-dashboard-header">
        <div>
          <p className="dashboard-eyebrow">DONOR PORTAL</p>
          <h1>My Profile</h1>
          <p>View your personal and donor information.</p>
        </div>
      </header>

      <section className="donor-dashboard-section">
        <h2>Personal Information</h2>

        <div className="donor-profile-grid">
          <div className="donor-info-item">
            <span>Full Name</span>
            <strong>{profile.fullName}</strong>
          </div>

          <div className="donor-info-item">
            <span>Email</span>
            <strong>{profile.email}</strong>
          </div>

          <div className="donor-info-item">
            <span>Phone</span>
            <strong>{profile.phoneNumber || "Not provided"}</strong>
          </div>

          <div className="donor-info-item">
            <span>Date of Birth</span>
            <strong>{profile.dateOfBirth || "Not provided"}</strong>
          </div>
        </div>
      </section>

      <section className="donor-dashboard-section">
        <h2>Donor Information</h2>

        <div className="donor-profile-grid">
          <div className="donor-info-item">
            <span>Blood Group</span>
            <strong>{profile.bloodGroup}</strong>
          </div>

          <div className="donor-info-item">
            <span>Weight</span>
            <strong>
              {profile.weightKg ? `${profile.weightKg} kg` : "Not provided"}
            </strong>
          </div>

          <div className="donor-info-item">
            <span>Height</span>
            <strong>{formatHeight(profile.heightCm)}</strong>
          </div>
        </div>
      </section>

      <section className="donor-dashboard-section">
        <h2>Location Information</h2>

        <div className="donor-profile-grid">
          <div className="donor-info-item">
            <span>Location</span>
            <strong>{location || "Not provided"}</strong>
          </div>

          <div className="donor-info-item">
            <span>Pincode</span>
            <strong>{profile.pincode || "Not provided"}</strong>
          </div>
        </div>
      </section>

      <section className="donor-dashboard-section">
        <h2>Availability Management</h2>

        <div className="donor-status-row">
          <div>
            <span>Current Availability</span>
            <strong>{profile.availabilityStatus || "Not set"}</strong>
          </div>

          <div className="availability-actions">
            <button
              className="availability-btn"
              onClick={() => handleAvailabilityChange("AVAILABLE")}
              disabled={
                updatingAvailability ||
                profile.availabilityStatus === "AVAILABLE"
              }
            >
              Available
            </button>

            <button
              className="availability-btn unavailable-btn"
              onClick={() => handleAvailabilityChange("UNAVAILABLE")}
              disabled={
                updatingAvailability ||
                profile.availabilityStatus === "UNAVAILABLE"
              }
            >
              Unavailable
            </button>
          </div>
        </div>

        {updatingAvailability && <p>Updating availability...</p>}

        {message && <p className="success-message">{message}</p>}

        {error && <p className="form-error">{error}</p>}
      </section>
    </div>
  );
}

export default DonorProfile;
