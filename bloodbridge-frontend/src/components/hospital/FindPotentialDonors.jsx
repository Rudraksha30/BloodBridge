import { useState } from "react";

import {
  getPotentialDonors,
  inviteDonor,
} from "../../services/bloodRequestService";

import "../../styles/FindPotentialDonors.css";

function FindPotentialDonors({ requestId }) {
  const [donors, setDonors] = useState([]);
  const [invitedDonors, setInvitedDonors] = useState([]);
  const [showDonors, setShowDonors] = useState(false);

  const [loading, setLoading] = useState(false);
  const [invitingDonorId, setInvitingDonorId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFindDonors = async () => {
    if (showDonors) {
      setShowDonors(false);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await getPotentialDonors(requestId);

      setDonors(Array.isArray(result) ? result : []);
      setShowDonors(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to find potential donors.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (donorId) => {
    setInvitingDonorId(donorId);
    setError("");
    setSuccess("");

    try {
      await inviteDonor(requestId, donorId);

      setInvitedDonors((previous) => [...previous, donorId]);
      setSuccess(`Invitation sent successfully to donor #${donorId}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.response?.status === 409
            ? "This donor has already been invited."
            : "Unable to send donor invitation."),
      );
    } finally {
      setInvitingDonorId(null);
    }
  };

  return (
    <div className="find-potential-donors">
      <button
        type="button"
        className="find-donors-button"
        onClick={handleFindDonors}
        disabled={loading}
      >
        {loading
          ? "Finding Donors..."
          : showDonors
            ? "Hide Potential Donors"
            : "Find Potential Donors"}
      </button>

      {error && <p className="donor-list-error">{error}</p>}
      {success && <p className="donor-list-success">{success}</p>}

      {showDonors && (
        <div className="potential-donors-list">
          <h4>Potential Donors for Request #{requestId}</h4>

          {donors.length === 0 ? (
            <p>No potential donors found for this request.</p>
          ) : (
            donors.map((donor) => {
              const alreadyInvited = invitedDonors.includes(donor.donorId);

              return (
                <div className="potential-donor-card" key={donor.donorId}>
                  <div className="potential-donor-info">
                    <strong>Donor #{donor.donorId}</strong>
                    <span>Blood Group: {donor.bloodGroup}</span>
                    <span>
                      Location:{" "}
                      {[donor.localityName, donor.cityName, donor.stateName]
                        .filter(Boolean)
                        .join(", ") || "Not available"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="invite-donor-button"
                    onClick={() => handleInvite(donor.donorId)}
                    disabled={alreadyInvited || invitingDonorId !== null}
                  >
                    {alreadyInvited
                      ? "Invited"
                      : invitingDonorId === donor.donorId
                        ? "Sending..."
                        : "Invite Donor"}
                  </button>
                </div>
              );
            })
          )}

          <p className="donor-matching-note">
            These are preliminary matches only. Final compatibility and donor
            eligibility must be assessed by qualified blood-bank professionals.
          </p>
        </div>
      )}
    </div>
  );
}

export default FindPotentialDonors;
