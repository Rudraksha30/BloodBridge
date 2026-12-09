import { useEffect, useState } from "react";

import {
  getPendingAppeals,
  approveAppeal,
  rejectAppeal,
} from "../../services/adminService";

import "../../styles/AdminDashboard.css";
import "../../styles/AppealsManagement.css";

function AppealsManagement() {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [processingAppealId, setProcessingAppealId] = useState(null);

  async function loadPendingAppeals() {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingAppeals();
      setAppeals(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load pending appeals.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendingAppeals();
  }, []);

  async function handleApproveAppeal(appealId) {
    const confirmed = window.confirm(
      "Approve this donor explanation? No reliability points will be deducted.",
    );

    if (!confirmed) return;

    try {
      setProcessingAppealId(appealId);
      setError("");
      setMessage("");

      await approveAppeal(appealId);

      setMessage("Donor explanation approved. No points were deducted.");

      await loadPendingAppeals();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to approve this explanation.",
      );
    } finally {
      setProcessingAppealId(null);
    }
  }

  async function handleRejectAppeal(appealId) {
    const confirmed = window.confirm(
      "Reject this explanation? 10 reliability points will be deducted from the donor.",
    );

    if (!confirmed) return;

    try {
      setProcessingAppealId(appealId);
      setError("");
      setMessage("");

      await rejectAppeal(appealId);

      setMessage("Explanation rejected. Reliability points were deducted.");

      await loadPendingAppeals();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reject this explanation.",
      );
    } finally {
      setProcessingAppealId(null);
    }
  }

  return (
    <div className="appeals-management-page">
      <div className="appeals-page-header">
        <div>
          <p className="appeals-page-subtitle">ADMINISTRATION / RELIABILITY</p>

          <h1>Appeals & Reliability Management</h1>

          <p>
            Review donor explanations submitted after reported no-show
            incidents.
          </p>
        </div>

        <div className="appeals-header-right">
          <div className="appeals-count-card">
            <span>Pending Appeals</span>
            <strong>{appeals.length}</strong>
          </div>

          <button
            className="appeals-refresh-btn"
            onClick={loadPendingAppeals}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {message && <div className="admin-success">{message}</div>}

      {error && <div className="admin-error">{error}</div>}

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Pending No-Show Appeals</h2>
            <p>Review each explanation before making a decision.</p>
          </div>
        </div>

        {loading ? (
          <p className="admin-info">Loading appeals...</p>
        ) : appeals.length === 0 ? (
          <p className="admin-info">
            No donor explanations are currently waiting for review.
          </p>
        ) : (
          <div className="hospital-list">
            {appeals.map((appeal) => (
              <div className="hospital-card" key={appeal.appealId}>
                <div className="hospital-card-heading">
                  <h3>{appeal.donorName}</h3>
                  <span className="hospital-pending">PENDING REVIEW</span>
                </div>

                <div className="hospital-details">
                  <p>
                    <strong>Donor Email:</strong>{" "}
                    {appeal.donorEmail || "Not provided"}
                  </p>

                  <p>
                    <strong>Reliability Score:</strong>{" "}
                    {appeal.reliabilityScore ?? "Not available"}
                  </p>

                  <p>
                    <strong>Appeal ID:</strong> {appeal.appealId}
                  </p>

                  <p>
                    <strong>Request ID:</strong> {appeal.requestId}
                  </p>

                  <p>
                    <strong>Response ID:</strong> {appeal.responseId}
                  </p>

                  <p>
                    <strong>Submitted At:</strong>{" "}
                    {appeal.createdAt
                      ? new Date(appeal.createdAt).toLocaleString("en-IN")
                      : "Not available"}
                  </p>

                  <div className="appeal-explanation">
                    <strong>Donor Explanation:</strong>
                    <p>{appeal.explanation}</p>
                  </div>
                </div>

                <div className="hospital-actions">
                  <button
                    className="approve-button"
                    disabled={processingAppealId !== null}
                    onClick={() => handleApproveAppeal(appeal.appealId)}
                  >
                    {processingAppealId === appeal.appealId
                      ? "Processing..."
                      : "Approve Explanation"}
                  </button>

                  <button
                    className="reject-button"
                    disabled={processingAppealId !== null}
                    onClick={() => handleRejectAppeal(appeal.appealId)}
                  >
                    Reject Explanation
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

export default AppealsManagement;
