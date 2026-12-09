import { useEffect, useState } from "react";

import {
  getMyInvitations,
  updateInvitationResponse,
} from "../../services/donorInvitationService";

import "../../styles/DonorInvitations.css";

function DonorInvitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchInvitations = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyInvitations();
      setInvitations(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your notifications.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleResponse = async (responseId, responseStatus) => {
    setUpdatingId(responseId);
    setError("");
    setSuccess("");

    try {
      await updateInvitationResponse(responseId, responseStatus);

      setInvitations((previous) =>
        previous.map((invitation) =>
          invitation.responseId === responseId
            ? {
                ...invitation,
                responseStatus,
                respondedAt: new Date().toISOString(),
              }
            : invitation,
        ),
      );

      setSuccess(
        responseStatus === "ACCEPTED"
          ? "You have accepted the hospital's notification."
          : "You have declined the hospital's notification.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your response. Please try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Not available";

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

  const pendingInvitations = invitations.filter(
    (item) => item.responseStatus === "PENDING",
  );

  const answeredInvitations = invitations.filter(
    (item) => item.responseStatus !== "PENDING",
  );

  const renderInvitation = (invitation) => {
    const isUpdating = updatingId === invitation.responseId;
    const hospitalPhone = getPhoneNumber(invitation.hospitalPhoneNumber);

    return (
      <div className="donor-invitation-card" key={invitation.responseId}>
        <div className="donor-invitation-header">
          <h4>{invitation.hospitalName}</h4>

          <span
            className={`invitation-status ${invitation.responseStatus.toLowerCase()}`}
          >
            {invitation.responseStatus}
          </span>
        </div>

        <div className="donor-invitation-details">
          <p>
            <strong>Blood Group:</strong> {invitation.bloodGroup}
          </p>

          <p>
            <strong>Units Required:</strong> {invitation.unitsRequired}
          </p>

          <p>
            <strong>Priority:</strong> {invitation.priority}
          </p>

          <p>
            <strong>Hospital Address:</strong>{" "}
            {invitation.hospitalAddress || "Not available"}
          </p>

          <p>
            <strong>Required By:</strong> {formatDate(invitation.requiredBy)}
          </p>

          <p>
            <strong>Received On:</strong> {formatDate(invitation.createdAt)}
          </p>
        </div>

        {invitation.responseStatus === "PENDING" ? (
          <div className="donor-invitation-actions">
            <button
              type="button"
              className="accept-invitation-button"
              onClick={() => handleResponse(invitation.responseId, "ACCEPTED")}
              disabled={isUpdating || updatingId !== null}
            >
              {isUpdating ? "Updating..." : "Accept"}
            </button>

            <button
              type="button"
              className="decline-invitation-button"
              onClick={() => handleResponse(invitation.responseId, "DECLINED")}
              disabled={isUpdating || updatingId !== null}
            >
              {isUpdating ? "Updating..." : "Decline"}
            </button>
          </div>
        ) : (
          <>
            <p className="invitation-answered-message">
              You responded: <strong>{invitation.responseStatus}</strong>
              {invitation.respondedAt && (
                <> on {formatDate(invitation.respondedAt)}</>
              )}
            </p>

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
          </>
        )}
      </div>
    );
  };

  if (loading) {
    return <p>Loading your notifications...</p>;
  }

  return (
    <div className="donor-invitations">
      <div className="donor-invitations-heading">
        <h3>Hospital Notifications</h3>

        <button
          type="button"
          className="refresh-invitations-button"
          onClick={fetchInvitations}
          disabled={updatingId !== null}
        >
          Refresh
        </button>
      </div>

      {error && <p className="invitation-error">{error}</p>}
      {success && <p className="invitation-success">{success}</p>}

      <section className="invitation-section">
        <h4>Pending Notifications ({pendingInvitations.length})</h4>

        {pendingInvitations.length === 0 ? (
          <p className="no-invitations">
            You don't have any pending hospital notifications.
          </p>
        ) : (
          pendingInvitations.map(renderInvitation)
        )}
      </section>

      <section className="invitation-section">
        <h4>Response History ({answeredInvitations.length})</h4>

        {answeredInvitations.length === 0 ? (
          <p className="no-invitations">
            You haven't responded to any notifications yet.
          </p>
        ) : (
          answeredInvitations.map(renderInvitation)
        )}
      </section>

      <p className="donor-invitation-note">
        Accepting a notification indicates your willingness to be contacted. It
        does not confirm medical eligibility or guarantee a donation. Final
        donor eligibility and clearance are determined by qualified blood-bank
        professionals.
      </p>
    </div>
  );
}

export default DonorInvitations;
