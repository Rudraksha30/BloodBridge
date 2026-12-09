import { useEffect, useState } from "react";

import {
  getPendingHospitals,
  approveHospital,
  rejectHospital,
} from "../../services/adminService";

import "../../styles/AdminDashboard.css";

function HospitalVerification() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [processingId, setProcessingId] = useState(null);

  async function loadPendingHospitals() {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingHospitals();
      setHospitals(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load pending hospitals.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendingHospitals();
  }, []);

  async function handleApprove(hospitalId) {
    const confirmed = window.confirm(
      "Are you sure you want to approve this hospital?",
    );

    if (!confirmed) return;

    try {
      setProcessingId(hospitalId);
      setError("");
      setMessage("");

      await approveHospital(hospitalId);

      setMessage("Hospital approved successfully.");
      await loadPendingHospitals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to approve hospital.");
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject(hospitalId) {
    const reason = window.prompt(
      "Enter the reason for rejecting this hospital:",
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("Rejection reason is required.");
      return;
    }

    try {
      setProcessingId(hospitalId);
      setError("");
      setMessage("");

      await rejectHospital(hospitalId, reason.trim());

      setMessage("Hospital rejected successfully.");
      await loadPendingHospitals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reject hospital.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="hospital-verification-page">
      <header className="hospital-verification-header">
        <div>
          <p className="hospital-verification-subtitle">
            ADMINISTRATION / VERIFICATION
          </p>

          <h1>Hospital Verification</h1>

          <p>
            Review hospital registration details and verify their legitimacy.
          </p>
        </div>

        <div className="hospital-header-actions">
          <span className="pending-count">Pending: {hospitals.length}</span>

          <button
            className="hospital-refresh-btn"
            onClick={loadPendingHospitals}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>
      </header>

      {message && <div className="admin-success">{message}</div>}

      {error && <div className="admin-error">{error}</div>}

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Pending Hospital Registrations</h2>
            <p>Verify the submitted information before approving a hospital.</p>
          </div>
        </div>

        {loading ? (
          <p className="admin-info">Loading hospitals...</p>
        ) : hospitals.length === 0 ? (
          <p className="admin-info">
            No hospitals are currently waiting for approval.
          </p>
        ) : (
          <div className="hospital-list">
            {hospitals.map((hospital) => (
              <div className="hospital-card" key={hospital.hospitalId}>
                <div className="hospital-card-heading">
                  <h3>{hospital.hospitalName}</h3>
                  <span className="hospital-pending">PENDING</span>
                </div>

                <div className="hospital-details">
                  <p>
                    <strong>Registration Number:</strong>{" "}
                    {hospital.registrationNumber}
                  </p>

                  <p>
                    <strong>Registration Authority:</strong>{" "}
                    {hospital.registrationAuthority || "Not provided"}
                  </p>

                  <p>
                    <strong>Hospital Type:</strong>{" "}
                    {hospital.hospitalType || "Not provided"}
                  </p>

                  <p>
                    <strong>Official Email:</strong>{" "}
                    {hospital.officialEmail || "Not provided"}
                  </p>

                  <p>
                    <strong>Address:</strong>{" "}
                    {[
                      hospital.address,
                      hospital.city,
                      hospital.state,
                      hospital.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </p>
                </div>

                <div className="hospital-actions">
                  <button
                    className="approve-button"
                    disabled={processingId !== null}
                    onClick={() => handleApprove(hospital.hospitalId)}
                  >
                    {processingId === hospital.hospitalId
                      ? "Processing..."
                      : "Approve"}
                  </button>

                  <button
                    className="reject-button"
                    disabled={processingId !== null}
                    onClick={() => handleReject(hospital.hospitalId)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HospitalVerification;
