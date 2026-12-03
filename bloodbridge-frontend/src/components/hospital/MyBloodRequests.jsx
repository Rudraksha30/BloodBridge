import { useEffect, useState } from "react";
import { getMyBloodRequests } from "../../services/bloodRequestService";

import FindPotentialDonors from "./FindPotentialDonors";

import "../../styles/MyBloodRequests.css";

function formatDateTime(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MyBloodRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getMyBloodRequests();
        setRequests(Array.isArray(result) ? result : []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your blood requests.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  return (
    <section className="my-blood-requests">
      <h2>My Blood Requests</h2>

      <p className="requests-description">
        View and track the blood requests created by your hospital.
      </p>

      {loading && <p>Loading your blood requests...</p>}

      {error && <p className="requests-error">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p className="no-requests">
          You haven't created any blood requests yet.
        </p>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="requests-table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Blood Group</th>
                <th>Units</th>
                <th>Priority</th>
                <th>Required By</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Potential Donors</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((request) => (
                <tr key={request.requestId}>
                  <td>#{request.requestId}</td>
                  <td>
                    <strong>{request.bloodGroup}</strong>
                  </td>
                  <td>{request.unitsRequired}</td>
                  <td>
                    <span
                      className={`request-priority priority-${(
                        request.priority || ""
                      ).toLowerCase()}`}
                    >
                      {request.priority}
                    </span>
                  </td>
                  <td>{formatDateTime(request.requiredBy)}</td>
                  <td>
                    <span className="request-status">
                      {request.requestStatus}
                    </span>
                  </td>
                  <td>{formatDateTime(request.createdAt)}</td>
                  <td>
                    <FindPotentialDonors requestId={request.requestId} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <p className="request-count">Total requests: {requests.length}</p>
      )}
    </section>
  );
}

export default MyBloodRequests;
