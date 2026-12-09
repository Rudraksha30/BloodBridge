import { useEffect, useState } from "react";

import {
  getAllDonors,
  searchAndFilterDonors,
  getDonorDetails,
  updateDonorAccountStatus,
} from "../../services/adminService";

import "../../styles/DonorManagement.css";

function DonorManagement() {
  const [donors, setDonors] = useState([]);
  const [selectedDonor, setSelectedDonor] = useState(null);

  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState("");
  const [accountStatus, setAccountStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadDonors();
  }, []);

  const loadDonors = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllDonors();
      setDonors(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load donors.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const filters = {
        search: search.trim() || undefined,
        bloodGroup: bloodGroup || undefined,
        availabilityStatus: availabilityStatus || undefined,
        accountStatus: accountStatus || undefined,
      };

      const data = await searchAndFilterDonors(filters);
      setDonors(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to search donors.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearch("");
    setBloodGroup("");
    setAvailabilityStatus("");
    setAccountStatus("");

    loadDonors();
  };

  const handleViewDetails = async (donorId) => {
    try {
      setDetailsLoading(true);
      setSelectedDonor(null);
      setError("");

      const data = await getDonorDetails(donorId);
      setSelectedDonor(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load donor details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (donorId, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this donor's account status to ${newStatus}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      const updatedDonor = await updateDonorAccountStatus(donorId, newStatus);

      setDonors((previousDonors) =>
        previousDonors.map((donor) =>
          donor.donorId === donorId ? updatedDonor : donor,
        ),
      );

      if (selectedDonor?.donorId === donorId) {
        setSelectedDonor(updatedDonor);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update donor account status.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusClass = (status) => {
    return status ? status.toLowerCase().replaceAll("_", "-") : "";
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="donor-management-page">
      <div className="donor-management-header">
        <div>
          <p className="donor-management-subtitle">
            ADMINISTRATION / MANAGEMENT
          </p>
          <h1>Donor Management</h1>
          <p>View, search and manage registered blood donors.</p>
        </div>

        <button
          className="donor-refresh-btn"
          onClick={loadDonors}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="donor-management-summary">
        <div className="donor-summary-card">
          <span>Total Donors</span>
          <h2>{donors.length}</h2>
        </div>

        <div className="donor-summary-card">
          <span>Available Donors</span>
          <h2>
            {
              donors.filter((donor) => donor.availabilityStatus === "AVAILABLE")
                .length
            }
          </h2>
        </div>

        <div className="donor-summary-card">
          <span>Active Accounts</span>
          <h2>
            {donors.filter((donor) => donor.accountStatus === "ACTIVE").length}
          </h2>
        </div>
      </div>

      <div className="donor-filter-card">
        <h3>Search and Filters</h3>

        <form onSubmit={handleSearch}>
          <div className="donor-filter-grid">
            <div className="donor-filter-field donor-search-field">
              <label htmlFor="donorSearch">Search Donors</label>
              <input
                id="donorSearch"
                type="text"
                placeholder="Name, email or phone number"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="donor-filter-field">
              <label htmlFor="donorBloodGroup">Blood Group</label>
              <select
                id="donorBloodGroup"
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
              >
                <option value="">All Blood Groups</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                  (group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="donor-filter-field">
              <label htmlFor="donorAvailability">Availability</label>
              <select
                id="donorAvailability"
                value={availabilityStatus}
                onChange={(event) => setAvailabilityStatus(event.target.value)}
              >
                <option value="">All Availability</option>
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Unavailable</option>
                <option value="INVALID">Invalid</option>
              </select>
            </div>

            <div className="donor-filter-field">
              <label htmlFor="donorAccountStatus">Account Status</label>
              <select
                id="donorAccountStatus"
                value={accountStatus}
                onChange={(event) => setAccountStatus(event.target.value)}
              >
                <option value="">All Accounts</option>
                <option value="ACTIVE">Active</option>
                <option value="DEACTIVATED">Deactivated</option>
                <option value="BLOCKED">Blocked</option>
              </select>
            </div>
          </div>

          <div className="donor-filter-actions">
            <button type="submit" disabled={loading}>
              Search Donors
            </button>

            <button
              type="button"
              className="donor-reset-btn"
              onClick={handleReset}
              disabled={loading}
            >
              Reset Filters
            </button>
          </div>
        </form>
      </div>

      {error && <div className="donor-error-message">{error}</div>}

      <div className="donor-table-card">
        <div className="donor-table-heading">
          <h3>Registered Donors</h3>
          <span>{donors.length} records</span>
        </div>

        {loading ? (
          <div className="donor-page-message">Loading donors...</div>
        ) : donors.length === 0 ? (
          <div className="donor-page-message">No donors found.</div>
        ) : (
          <div className="donor-table-wrapper">
            <table className="donor-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Contact</th>
                  <th>Blood Group</th>
                  <th>Location</th>
                  <th>Availability</th>
                  <th>Reliability</th>
                  <th>Account</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {donors.map((donor) => (
                  <tr key={donor.donorId}>
                    <td>
                      <strong>{donor.fullName}</strong>
                      <small>ID: {donor.donorId}</small>
                    </td>

                    <td>
                      <span>{donor.email}</span>
                      <small>{donor.phoneNumber || "No phone"}</small>
                    </td>

                    <td>
                      <span className="donor-blood-badge">
                        {donor.bloodGroup}
                      </span>
                    </td>

                    <td>
                      {[donor.locality, donor.city, donor.state]
                        .filter(Boolean)
                        .join(", ") || "Not available"}
                    </td>

                    <td>
                      <span
                        className={`donor-status-badge ${getStatusClass(
                          donor.availabilityStatus,
                        )}`}
                      >
                        {donor.availabilityStatus || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <strong>{donor.reliabilityScore ?? 100}/100</strong>
                    </td>

                    <td>
                      <span
                        className={`donor-status-badge ${getStatusClass(
                          donor.accountStatus,
                        )}`}
                      >
                        {donor.accountStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="donor-view-btn"
                        onClick={() => handleViewDetails(donor.donorId)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailsLoading && (
        <div className="donor-page-message">Loading donor details...</div>
      )}

      {selectedDonor && (
        <div className="donor-modal-overlay">
          <div className="donor-details-modal">
            <div className="donor-modal-header">
              <div>
                <p>DONOR PROFILE</p>
                <h2>{selectedDonor.fullName}</h2>
              </div>

              <button
                className="donor-modal-close"
                onClick={() => setSelectedDonor(null)}
                aria-label="Close donor details"
              >
                ×
              </button>
            </div>

            <div className="donor-details-grid">
              <div>
                <span>Donor ID</span>
                <strong>{selectedDonor.donorId}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedDonor.email}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{selectedDonor.phoneNumber || "Not available"}</strong>
              </div>
              <div>
                <span>Date of Birth</span>
                <strong>{formatDate(selectedDonor.dateOfBirth)}</strong>
              </div>
              <div>
                <span>Blood Group</span>
                <strong>{selectedDonor.bloodGroup}</strong>
              </div>
              <div>
                <span>Weight</span>
                <strong>
                  {selectedDonor.weightKg != null
                    ? `${selectedDonor.weightKg} kg`
                    : "Not available"}
                </strong>
              </div>
              <div>
                <span>Height</span>
                <strong>
                  {selectedDonor.heightCm != null
                    ? `${selectedDonor.heightCm} cm`
                    : "Not available"}
                </strong>
              </div>
              <div>
                <span>Location</span>
                <strong>
                  {[
                    selectedDonor.locality,
                    selectedDonor.city,
                    selectedDonor.state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Not available"}
                </strong>
              </div>
              <div>
                <span>Pincode</span>
                <strong>{selectedDonor.pincode || "Not available"}</strong>
              </div>
              <div>
                <span>Availability</span>
                <strong>{selectedDonor.availabilityStatus}</strong>
              </div>
              <div>
                <span>Reliability Score</span>
                <strong>{selectedDonor.reliabilityScore ?? 100}/100</strong>
              </div>
              <div>
                <span>Last Donation</span>
                <strong>{formatDate(selectedDonor.lastDonationDate)}</strong>
              </div>
              <div>
                <span>Account Status</span>
                <strong>{selectedDonor.accountStatus}</strong>
              </div>
            </div>

            <div className="donor-account-actions">
              <h3>Account Management</h3>

              {selectedDonor.accountStatus !== "ACTIVE" && (
                <button
                  className="donor-action-activate"
                  disabled={actionLoading}
                  onClick={() =>
                    handleStatusChange(selectedDonor.donorId, "ACTIVE")
                  }
                >
                  Activate Account
                </button>
              )}

              {selectedDonor.accountStatus !== "DEACTIVATED" && (
                <button
                  className="donor-action-deactivate"
                  disabled={actionLoading}
                  onClick={() =>
                    handleStatusChange(selectedDonor.donorId, "DEACTIVATED")
                  }
                >
                  Deactivate Account
                </button>
              )}

              {selectedDonor.accountStatus !== "BLOCKED" && (
                <button
                  className="donor-action-block"
                  disabled={actionLoading}
                  onClick={() =>
                    handleStatusChange(selectedDonor.donorId, "BLOCKED")
                  }
                >
                  Block Account
                </button>
              )}
            </div>

            {actionLoading && (
              <p className="donor-action-loading">Updating account status...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DonorManagement;
