import { useEffect, useState } from "react";

import {
  getMyInvitations,
  updateInvitationResponse,
} from "../../services/donorService";

import "../../styles/DonorDashboard.css";

function DonorInvitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [respondingId, setRespondingId] = useState(null);

  const getActiveInvitations = (allInvitations) => {
    const now = new Date();

    return allInvitations.filter((invitation) => {
      if (!invitation.requiredBy) {
        return false;
      }

      return new Date(invitation.requiredBy) > now;
    });
  };

  useEffect(() => {
    const fetchInvitations = async () => {
      try {
        const data = await getMyInvitations();

        setInvitations(getActiveInvitations(Array.isArray(data) ? data : []));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to load your invitations.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvitations();
  }, []);

  const handleInvitationResponse = async (responseId, responseStatus) => {
    setRespondingId(responseId);
    setError("");
    setMessage("");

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

      setMessage(`Invitation ${responseStatus.toLowerCase()} successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to update this invitation. Please try again.",
      );
    } finally {
      setRespondingId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return "";

    return phoneNumber.trim().replace(/[^\d+]/g, "");
  };

  const getSmsMessage = (invitation) => {
    return `Hello ${invitation.hospitalName}, I had accepted your blood donation request for ${invitation.bloodGroup} blood (Request ID: ${invitation.requestId}). I am currently unavailable and may not be able to come for the donation. Please contact me to discuss this. Thank you.`;
  };

  if (loading) {
    return <p>Loading your invitations...</p>;
  }

  return (
    <div className="dashboard-page">
      <header className="donor-dashboard-header">
        <div>
          <p className="dashboard-eyebrow">DONOR PORTAL</p>
          <h1>My Invitations</h1>
          <p>Manage blood donation invitations received from hospitals.</p>
        </div>
      </header>

      <section className="donor-dashboard-section">
        <div className="section-title-row">
          <div>
            <h2>Blood Donation Invitations</h2>
            <p>Review and respond to hospital invitations.</p>
          </div>

          <span className="invitation-count">{invitations.length} Active</span>
        </div>

        {error && <p className="form-error">{error}</p>}

        {message && <p className="success-message">{message}</p>}

        {invitations.length === 0 && !error && (
          <div className="empty-invitations">
            <h3>No invitations yet</h3>
            <p>
              When a hospital sends you a blood donation invitation, it will
              appear here.
            </p>
          </div>
        )}

        <div className="invitation-list">
          {invitations.map((invitation) => {
            const hospitalPhone = getPhoneNumber(
              invitation.hospitalPhoneNumber,
            );

            const isResponding = respondingId === invitation.responseId;

            return (
              <article className="invitation-card" key={invitation.responseId}>
                <div className="invitation-card-header">
                  <div>
                    <h3>{invitation.hospitalName}</h3>
                    <p>
                      {invitation.hospitalAddress || "Address not available"}
                    </p>
                  </div>

                  <span
                    className={`invitation-status status-${(
                      invitation.responseStatus || ""
                    ).toLowerCase()}`}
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
                      type="button"
                      className="accept-btn"
                      onClick={() =>
                        handleInvitationResponse(
                          invitation.responseId,
                          "ACCEPTED",
                        )
                      }
                      disabled={respondingId !== null}
                    >
                      {isResponding ? "Please wait..." : "Accept Invitation"}
                    </button>

                    <button
                      type="button"
                      className="decline-btn"
                      onClick={() =>
                        handleInvitationResponse(
                          invitation.responseId,
                          "DECLINED",
                        )
                      }
                      disabled={respondingId !== null}
                    >
                      {isResponding ? "Please wait..." : "Decline"}
                    </button>
                  </div>
                )}

                {invitation.responseStatus === "ACCEPTED" && (
                  <div className="donor-contact-actions">
                    {hospitalPhone ? (
                      <>
                        <a
                          href={`tel:${hospitalPhone}`}
                          className="call-hospital-button"
                        >
                          Call Hospital
                        </a>

                        <a
                          href={`sms:${hospitalPhone}?body=${encodeURIComponent(
                            getSmsMessage(invitation),
                          )}`}
                          className="sms-hospital-button"
                        >
                          SMS Hospital
                        </a>
                      </>
                    ) : (
                      <p className="contact-number-unavailable">
                        Hospital contact number is not available.
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default DonorInvitations;
