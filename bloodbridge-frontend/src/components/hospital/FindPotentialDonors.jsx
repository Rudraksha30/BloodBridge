import { useState } from "react";

import {
  getPotentialDonors,
  inviteDonor,
  getRequestResponses,
} from "../../services/bloodRequestService";

import { completeDonation } from "../../services/donationService";

import "../../styles/FindPotentialDonors.css";

function FindPotentialDonors({ requestId }) {
  const [donors, setDonors] = useState([]);
  const [invitedDonors, setInvitedDonors] = useState([]);
  const [showDonors, setShowDonors] = useState(false);

  const [responses, setResponses] = useState([]);
  const [showResponses, setShowResponses] = useState(false);

  const [radiusKm, setRadiusKm] = useState(10);
  const [loading, setLoading] = useState(false);
  const [loadingResponses, setLoadingResponses] = useState(false);

  const [invitingDonorId, setInvitingDonorId] = useState(null);
  const [completingResponseId, setCompletingResponseId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [responseError, setResponseError] = useState("");
  const [responseSuccess, setResponseSuccess] = useState("");

  // Find potential donors.
  const handleFindDonors = async () => {
    if (showDonors) {
      setShowDonors(false);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await getPotentialDonors(requestId, radiusKm);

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

  // Change search radius.
  const handleRadiusChange = (event) => {
    setRadiusKm(Number(event.target.value));
    setDonors([]);
    setShowDonors(false);
    setError("");
    setSuccess("");
  };

  // Notify a donor.
  const handleNotifyDonor = async (donorId) => {
    setInvitingDonorId(donorId);
    setError("");
    setSuccess("");

    try {
      await inviteDonor(requestId, donorId);

      setInvitedDonors((previous) =>
        previous.includes(donorId) ? previous : [...previous, donorId],
      );

      setSuccess(`Notification sent successfully to donor #${donorId}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.response?.status === 409
            ? "This donor has already been notified."
            : "Unable to notify this donor."),
      );
    } finally {
      setInvitingDonorId(null);
    }
  };

  // Load donor responses.
  const handleViewResponses = async () => {
    if (showResponses) {
      setShowResponses(false);
      return;
    }

    setLoadingResponses(true);
    setResponseError("");
    setResponseSuccess("");

    try {
      const result = await getRequestResponses(requestId);

      setResponses(Array.isArray(result) ? result : []);
      setShowResponses(true);
    } catch (err) {
      setResponseError(
        err.response?.data?.message || "Unable to load donor responses.",
      );
    } finally {
      setLoadingResponses(false);
    }
  };

  // Complete an accepted donation.
  const handleCompleteDonation = async (responseId) => {
    const confirmed = window.confirm(
      "Confirm that this donor has successfully completed the donation?",
    );

    if (!confirmed) {
      return;
    }

    setCompletingResponseId(responseId);
    setResponseError("");
    setResponseSuccess("");

    try {
      const result = await completeDonation(responseId);

      setResponses((previous) =>
        previous.map((item) =>
          item.responseId === responseId
            ? { ...item, responseStatus: "COMPLETED" }
            : item,
        ),
      );

      setResponseSuccess(
        `Donation completed successfully. Donation ID: ${result.donationId}.`,
      );
    } catch (err) {
      setResponseError(
        err.response?.data?.message || "Unable to complete the donation.",
      );
    } finally {
      setCompletingResponseId(null);
    }
  };

  // Separate donors according to distance.
  const nearbyDonors = donors.filter(
    (donor) =>
      donor.distanceKm !== null &&
      donor.distanceKm !== undefined &&
      donor.withinSearchRadius,
  );

  const outsideDonors = donors.filter(
    (donor) =>
      donor.distanceKm !== null &&
      donor.distanceKm !== undefined &&
      !donor.withinSearchRadius,
  );

  const unknownDistanceDonors = donors.filter(
    (donor) => donor.distanceKm === null || donor.distanceKm === undefined,
  );

  // Render a potential donor card.
  const renderDonorCard = (donor) => {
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

          <span>
            Distance:{" "}
            {donor.distanceKm !== null && donor.distanceKm !== undefined
              ? `${donor.distanceKm} km`
              : "Unavailable"}
          </span>
        </div>

        <button
          type="button"
          className="invite-donor-button"
          onClick={() => handleNotifyDonor(donor.donorId)}
          disabled={alreadyInvited || invitingDonorId !== null}
        >
          {alreadyInvited
            ? "Notified"
            : invitingDonorId === donor.donorId
              ? "Sending..."
              : "Notify Donor"}
        </button>
      </div>
    );
  };

  // Render donor response status.
  const renderResponseStatus = (status) => {
    const normalizedStatus = (status || "PENDING").toLowerCase();

    return (
      <span className={`hospital-response-status status-${normalizedStatus}`}>
        {status || "PENDING"}
      </span>
    );
  };

  return (
    <div className="find-potential-donors">
      {/* Find Potential Donors */}

      <div className="donor-radius-control">
        <label htmlFor={`donor-radius-${requestId}`}>Search Radius</label>

        <select
          id={`donor-radius-${requestId}`}
          value={radiusKm}
          onChange={handleRadiusChange}
          disabled={loading}
        >
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
          <option value={15}>15 km</option>
          <option value={25}>25 km</option>
          <option value={50}>50 km</option>
        </select>
      </div>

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
            <>
              <section className="donor-result-section">
                <h5>Nearby Donors</h5>

                <p className="donor-section-description">
                  Donors within the selected {radiusKm} km radius.
                </p>

                {nearbyDonors.length > 0 ? (
                  nearbyDonors.map(renderDonorCard)
                ) : (
                  <p>No donors found within this radius.</p>
                )}
              </section>

              {outsideDonors.length > 0 && (
                <section className="donor-result-section">
                  <h5>Outside Selected Radius</h5>

                  <p className="donor-section-description">
                    These donors are farther away but may still be considered.
                  </p>

                  {outsideDonors.map(renderDonorCard)}
                </section>
              )}

              {unknownDistanceDonors.length > 0 && (
                <section className="donor-result-section">
                  <h5>Distance Unavailable</h5>

                  <p className="donor-section-description">
                    These donors do not have locality coordinates available.
                  </p>

                  {unknownDistanceDonors.map(renderDonorCard)}
                </section>
              )}
            </>
          )}

          <p className="donor-matching-note">
            These are preliminary matches only. BloodBridge coordinates
            potential donors; final compatibility and donor eligibility must be
            assessed by qualified blood-bank professionals.
          </p>
        </div>
      )}

      {/* Donor Response Tracking */}

      <div className="hospital-responses-section">
        <button
          type="button"
          className="view-responses-button"
          onClick={handleViewResponses}
          disabled={loadingResponses}
        >
          {loadingResponses
            ? "Loading Responses..."
            : showResponses
              ? "Hide Donor Responses"
              : "View Donor Responses"}
        </button>

        {responseError && <p className="donor-list-error">{responseError}</p>}

        {responseSuccess && (
          <p className="donor-list-success">{responseSuccess}</p>
        )}

        {showResponses && (
          <div className="hospital-responses-list">
            <h4>Donor Responses for Request #{requestId}</h4>

            {responses.length === 0 ? (
              <p>No donors have responded to this request yet.</p>
            ) : (
              responses.map((response) => {
                const status = (
                  response.responseStatus || "PENDING"
                ).toUpperCase();

                return (
                  <div
                    className="hospital-response-card"
                    key={response.responseId}
                  >
                    <div className="hospital-response-info">
                      <strong>{response.donorName}</strong>

                      <span>Donor ID: #{response.donorId}</span>

                      <span>Blood Group: {response.donorBloodGroup}</span>

                      <span>
                        Location:{" "}
                        {[response.localityName, response.cityName]
                          .filter(Boolean)
                          .join(", ") || "Not available"}
                      </span>

                      <span>
                        Invitation Status: {renderResponseStatus(status)}
                      </span>
                    </div>

                    {status === "ACCEPTED" && (
                      <button
                        type="button"
                        className="complete-donation-button"
                        onClick={() =>
                          handleCompleteDonation(response.responseId)
                        }
                        disabled={completingResponseId !== null}
                      >
                        {completingResponseId === response.responseId
                          ? "Completing..."
                          : "Mark Donation Completed"}
                      </button>
                    )}

                    {status === "COMPLETED" && (
                      <span className="donation-completed-label">
                        <span aria-hidden="true">✓</span> Donation Completed
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default FindPotentialDonors;
