import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getDonorProfile,
  updateDonorAvailability,
} from "../../services/donorService";

import {
  getMyInvitations,
  updateInvitationResponse,
} from "../../services/donorInvitationService";

import { useAuth } from "../../context/AuthContext";

import "../../styles/DonorDashboard.css";

function DonorDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [invitations, setInvitations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingInvitations, setLoadingInvitations] = useState(true);

  const [error, setError] = useState("");
  const [invitationError, setInvitationError] = useState("");
  const [invitationMessage, setInvitationMessage] = useState("");

  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  const [respondingId, setRespondingId] = useState(null);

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

    const fetchInvitations = async () => {
      try {
        const data = await getMyInvitations();
        setInvitations(data);
      } catch (err) {
        setInvitationError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to load your invitations.",
        );
      } finally {
        setLoadingInvitations(false);
      }
    };

    fetchProfile();
    fetchInvitations();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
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

  const handleInvitationResponse = async (responseId, responseStatus) => {
    setRespondingId(responseId);
    setInvitationError("");
    setInvitationMessage("");

    try {
      const updatedInvitation = await updateInvitationResponse(
        responseId,
        responseStatus,
      );

      setInvitations((previousInvitations) =>
        previousInvitations.map((invitation) =>
          invitation.responseId === responseId ? updatedInvitation : invitation,
        ),
      );

      setInvitationMessage(
        `Invitation ${responseStatus.toLowerCase()} successfully.`,
      );
    } catch (err) {
      setInvitationError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to update this invitation. Please try again.",
      );
    } finally {
      setRespondingId(null);
    }
  };

  const formatHeight = (heightCm) => {
    if (!heightCm) return "Not provided";

    const totalInches = Math.round(heightCm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;

    return `${feet} ft ${inches} in`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    return new Date(dateValue).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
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
      <header className="donor-dashboard-header">
        <div>
          <p className="dashboard-eyebrow">BLOODBRIDGE DONOR PORTAL</p>
          <h1>Donor Dashboard</h1>
          <p>Welcome, {profile.fullName}!</p>
        </div>

        <button className="donor-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="donor-dashboard-section">
        <h2>My Profile</h2>

        <div className="donor-profile-grid">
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
        <h2>Donor Information</h2>

        <div className="donor-status-row">
          <div>
            <span>Availability</span>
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

        {availabilityMessage && (
          <p className="success-message">{availabilityMessage}</p>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="donor-score-grid">
          <div className="donor-score-card">
            <span>Reliability Score</span>
            <strong>{profile.reliabilityScore ?? 100}/100</strong>
          </div>

          <div className="donor-score-card">
            <span>Last Donation</span>
            <strong>
              {profile.lastDonationDate || "No donation recorded"}
            </strong>
          </div>
        </div>
      </section>

      <section className="donor-dashboard-section">
        <div className="section-title-row">
          <div>
            <h2>My Blood Donation Invitations</h2>
            <p>Invitations received from registered hospitals.</p>
          </div>

          <span className="invitation-count">{invitations.length} Total</span>
        </div>

        {loadingInvitations && <p>Loading your invitations...</p>}

        {invitationError && <p className="form-error">{invitationError}</p>}

        {invitationMessage && (
          <p className="success-message">{invitationMessage}</p>
        )}

        {!loadingInvitations &&
          !invitationError &&
          invitations.length === 0 && (
            <div className="empty-invitations">
              <h3>No invitations yet</h3>
              <p>
                When a hospital sends you a blood donation invitation, it will
                appear here.
              </p>
            </div>
          )}

        <div className="invitation-list">
          {invitations.map((invitation) => (
            <article className="invitation-card" key={invitation.responseId}>
              <div className="invitation-card-header">
                <div>
                  <h3>{invitation.hospitalName}</h3>
                  <p>{invitation.hospitalAddress}</p>
                </div>

                <span
                  className={`invitation-status status-${invitation.responseStatus.toLowerCase()}`}
                >
                  {invitation.responseStatus}
                </span>
              </div>

              <div className="invitation-details-grid">
                <div>
                  <span>Blood Group</span>
                  <strong>{invitation.bloodGroup}</strong>
                </div>

                <div>
                  <span>Units Required</span>
                  <strong>{invitation.unitsRequired}</strong>
                </div>

                <div>
                  <span>Priority</span>
                  <strong>{invitation.priority}</strong>
                </div>

                <div>
                  <span>Required By</span>
                  <strong>{formatDate(invitation.requiredBy)}</strong>
                </div>

                <div>
                  <span>Invited At</span>
                  <strong>{formatDate(invitation.createdAt)}</strong>
                </div>

                <div>
                  <span>Responded At</span>
                  <strong>
                    {invitation.respondedAt
                      ? formatDate(invitation.respondedAt)
                      : "Not responded"}
                  </strong>
                </div>
              </div>

              {invitation.responseStatus === "PENDING" && (
                <div className="invitation-actions">
                  <button
                    className="accept-btn"
                    onClick={() =>
                      handleInvitationResponse(
                        invitation.responseId,
                        "ACCEPTED",
                      )
                    }
                    disabled={respondingId !== null}
                  >
                    {respondingId === invitation.responseId
                      ? "Please wait..."
                      : "Accept Invitation"}
                  </button>

                  <button
                    className="decline-btn"
                    onClick={() =>
                      handleInvitationResponse(
                        invitation.responseId,
                        "DECLINED",
                      )
                    }
                    disabled={respondingId !== null}
                  >
                    Decline
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DonorDashboard;
