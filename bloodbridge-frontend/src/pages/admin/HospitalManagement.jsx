import { useEffect, useState } from "react";
import { Search, RefreshCw, Eye, X, Building2 } from "lucide-react";

import {
  getAllHospitals,
  searchAndFilterHospitals,
  getHospitalManagementDetails,
} from "../../services/adminService";

import "../../styles/HospitalManagement.css";

function HospitalManagement() {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedHospital, setSelectedHospital] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadHospitals = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllHospitals();
      setHospitals(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load hospitals. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {
        search: search.trim() || undefined,
        verificationStatus: verificationStatus || undefined,
      };

      const data = await searchAndFilterHospitals(filters);
      setHospitals(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to search hospitals.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearch("");
    setVerificationStatus("");
    loadHospitals();
  };

  const handleViewDetails = async (hospitalId) => {
    try {
      setDetailsLoading(true);
      setSelectedHospital(null);

      const data = await getHospitalManagementDetails(hospitalId);
      setSelectedHospital(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load hospital details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "VERIFIED":
        return "hospital-status verified";
      case "REJECTED":
        return "hospital-status rejected";
      default:
        return "hospital-status pending";
    }
  };

  return (
    <div className="hospital-management-page">
      <div className="hospital-management-header">
        <div>
          <p className="hospital-management-subtitle">
            ADMINISTRATION / MANAGEMENT
          </p>

          <h1>Hospital Management</h1>

          <p>View and manage registered hospital records.</p>
        </div>

        <button
          className="hospital-refresh-btn"
          onClick={loadHospitals}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="hospital-management-stats">
        <div className="hospital-stat-card">
          <div className="hospital-stat-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Hospitals Displayed</p>
            <h2>{hospitals.length}</h2>
          </div>
        </div>

        <div className="hospital-stat-card">
          <div className="hospital-stat-icon pending-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Pending</p>
            <h2>
              {
                hospitals.filter((h) => h.verificationStatus === "PENDING")
                  .length
              }
            </h2>
          </div>
        </div>

        <div className="hospital-stat-card">
          <div className="hospital-stat-icon verified-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Verified</p>
            <h2>
              {
                hospitals.filter((h) => h.verificationStatus === "VERIFIED")
                  .length
              }
            </h2>
          </div>
        </div>

        <div className="hospital-stat-card">
          <div className="hospital-stat-icon rejected-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Rejected</p>
            <h2>
              {
                hospitals.filter((h) => h.verificationStatus === "REJECTED")
                  .length
              }
            </h2>
          </div>
        </div>
      </div>

      <div className="hospital-management-card">
        <div className="hospital-management-filters">
          <div className="hospital-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search hospital name, email or registration number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>

          <select
            value={verificationStatus}
            onChange={(e) => setVerificationStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <button
            className="hospital-filter-btn"
            onClick={handleSearch}
            disabled={loading}
          >
            <Search size={16} />
            Search
          </button>

          <button
            className="hospital-reset-btn"
            onClick={handleReset}
            disabled={loading}
          >
            Reset
          </button>
        </div>

        {error && <div className="hospital-error">{error}</div>}

        {loading ? (
          <div className="hospital-loading">Loading hospitals...</div>
        ) : hospitals.length === 0 ? (
          <div className="hospital-empty">
            <Building2 size={38} />
            <h3>No hospitals found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        ) : (
          <div className="hospital-table-wrapper">
            <table className="hospital-management-table">
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Registration Number</th>
                  <th>Contact Email</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {hospitals.map((hospital) => (
                  <tr key={hospital.hospitalId}>
                    <td>
                      <div className="hospital-table-name">
                        <strong>{hospital.hospitalName}</strong>
                        <span>{hospital.fullName}</span>
                      </div>
                    </td>

                    <td>{hospital.registrationNumber}</td>

                    <td>{hospital.email}</td>

                    <td>
                      {[hospital.locality, hospital.city, hospital.state]
                        .filter(Boolean)
                        .join(", ") || "Not available"}
                    </td>

                    <td>
                      <span
                        className={getStatusClass(hospital.verificationStatus)}
                      >
                        {hospital.verificationStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="hospital-view-btn"
                        onClick={() => handleViewDetails(hospital.hospitalId)}
                      >
                        <Eye size={15} />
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
        <div className="hospital-modal-overlay">
          <div className="hospital-modal">
            <p>Loading hospital details...</p>
          </div>
        </div>
      )}

      {selectedHospital && (
        <div
          className="hospital-modal-overlay"
          onClick={() => setSelectedHospital(null)}
        >
          <div className="hospital-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hospital-modal-header">
              <div>
                <h2>Hospital Details</h2>
                <p>{selectedHospital.hospitalName}</p>
              </div>

              <button
                className="hospital-modal-close"
                onClick={() => setSelectedHospital(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="hospital-modal-body">
              <div className="hospital-detail-section">
                <h3>Hospital Information</h3>

                <div className="hospital-detail-grid">
                  <Detail
                    label="Hospital Name"
                    value={selectedHospital.hospitalName}
                  />
                  <Detail
                    label="Hospital Type"
                    value={selectedHospital.hospitalType}
                  />
                  <Detail
                    label="Registration Number"
                    value={selectedHospital.registrationNumber}
                  />
                  <Detail
                    label="Registration Authority"
                    value={selectedHospital.registrationAuthority}
                  />
                  <Detail
                    label="Official Email"
                    value={selectedHospital.officialEmail}
                  />
                </div>
              </div>

              <div className="hospital-detail-section">
                <h3>Account Information</h3>

                <div className="hospital-detail-grid">
                  <Detail
                    label="Contact Person"
                    value={selectedHospital.fullName}
                  />
                  <Detail label="Login Email" value={selectedHospital.email} />
                  <Detail
                    label="Phone Number"
                    value={selectedHospital.phoneNumber}
                  />
                </div>
              </div>

              <div className="hospital-detail-section">
                <h3>Location Information</h3>

                <div className="hospital-detail-grid">
                  <Detail label="Address" value={selectedHospital.address} />
                  <Detail label="Locality" value={selectedHospital.locality} />
                  <Detail label="City" value={selectedHospital.city} />
                  <Detail label="State" value={selectedHospital.state} />
                  <Detail label="Pincode" value={selectedHospital.pincode} />
                </div>
              </div>

              <div className="hospital-detail-section">
                <h3>Verification Information</h3>

                <div className="hospital-detail-grid">
                  <div className="hospital-detail-item">
                    <span>Verification Status</span>
                    <strong>
                      <span
                        className={getStatusClass(
                          selectedHospital.verificationStatus,
                        )}
                      >
                        {selectedHospital.verificationStatus}
                      </span>
                    </strong>
                  </div>

                  <Detail
                    label="Verified By (Admin ID)"
                    value={selectedHospital.verifiedBy}
                  />

                  <Detail
                    label="Verified At"
                    value={formatDate(selectedHospital.verifiedAt)}
                  />

                  <Detail
                    label="Rejection Reason"
                    value={selectedHospital.rejectionReason}
                  />

                  <Detail
                    label="Verification Document Reference"
                    value={selectedHospital.verificationDocument}
                  />
                </div>
              </div>
            </div>

            <div className="hospital-modal-footer">
              <button onClick={() => setSelectedHospital(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="hospital-detail-item">
      <span>{label}</span>
      <strong>
        {value !== null && value !== undefined && value !== ""
          ? value
          : "Not available"}
      </strong>
    </div>
  );
}

export default HospitalManagement;
