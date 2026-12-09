import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  getAllDonations,
  searchAndFilterDonations,
} from "../../services/adminService";

import "../../styles/DonationMonitoring.css";

function DonationMonitoring() {
  const [donations, setDonations] = useState([]);
  const [search, setSearch] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("");
  const [donationSource, setDonationSource] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllDonations();
      setDonations(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load donation records.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {
        search: search.trim(),
        verificationStatus,
        donationSource,
      };

      const data = await searchAndFilterDonations(filters);
      setDonations(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to search donation records.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearch("");
    setVerificationStatus("");
    setDonationSource("");

    loadDonations();
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    if (status === "VERIFIED") return "donation-status verified";
    if (status === "PENDING") return "donation-status pending";

    return "donation-status";
  };

  return (
    <div className="donation-monitoring-page">
      <div className="donation-monitoring-header">
        <div>
          <p className="donation-monitoring-subtitle">
            ADMINISTRATION / MONITORING
          </p>

          <h1>Donation Monitoring</h1>

          <p>View and monitor donation records across BloodBridge.</p>
        </div>

        <button
          className="donation-refresh-btn"
          onClick={loadDonations}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="donation-total-card">
        <span>Total Records</span>
        <strong>{donations.length}</strong>
      </div>

      <div className="donation-filter-card">
        <div className="donation-filter-group">
          <label>Search</label>
          <input
            type="text"
            placeholder="Donor name, email or hospital..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
        </div>

        <div className="donation-filter-group">
          <label>Verification Status</label>
          <select
            value={verificationStatus}
            onChange={(e) => setVerificationStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
          </select>
        </div>

        <div className="donation-filter-group">
          <label>Donation Source</label>
          <select
            value={donationSource}
            onChange={(e) => setDonationSource(e.target.value)}
          >
            <option value="">All Sources</option>
            <option value="BLOODBRIDGE">BloodBridge</option>
            <option value="EXTERNAL">External</option>
          </select>
        </div>

        <div className="donation-filter-actions">
          <button
            className="donation-search-btn"
            onClick={handleSearch}
            disabled={loading}
          >
            Search
          </button>

          <button
            className="donation-reset-btn"
            onClick={handleReset}
            disabled={loading}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="donation-table-card">
        <div className="donation-table-heading">
          <h2>Donation Records</h2>
          <span>{donations.length} records found</span>
        </div>

        {loading ? (
          <div className="donation-message">Loading donation records...</div>
        ) : error ? (
          <div className="donation-error">{error}</div>
        ) : donations.length === 0 ? (
          <div className="donation-message">No donation records found.</div>
        ) : (
          <div className="donation-table-wrapper">
            <table className="donation-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Donor</th>
                  <th>Hospital</th>
                  <th>Request ID</th>
                  <th>Donation Date</th>
                  <th>Source</th>
                  <th>Verification</th>
                </tr>
              </thead>

              <tbody>
                {donations.map((donation) => (
                  <tr key={donation.donationId}>
                    <td>#{donation.donationId}</td>

                    <td>
                      <div className="donation-person">
                        <strong>{donation.donorName || "—"}</strong>
                        <span>{donation.donorEmail || "—"}</span>
                      </div>
                    </td>

                    <td>{donation.hospitalName || "—"}</td>

                    <td>
                      {donation.bloodRequestId
                        ? `#${donation.bloodRequestId}`
                        : "—"}
                    </td>

                    <td>{formatDate(donation.donationDate)}</td>

                    <td>
                      <span className="donation-source">
                        {donation.donationSource === "BLOODBRIDGE"
                          ? "BloodBridge"
                          : "External"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={getStatusClass(donation.verificationStatus)}
                      >
                        {donation.verificationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DonationMonitoring;
