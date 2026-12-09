import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  ClipboardList,
  AlertTriangle,
  Droplets,
  Users,
  FilePlus,
} from "lucide-react";

import { getHospitalProfile } from "../../services/hospitalService";
import {
  getMyBloodRequests,
  getRequestResponses,
} from "../../services/bloodRequestService";

import "../../styles/HospitalDashboard.css";

function getActiveRequests(allRequests) {
  const now = new Date();

  return allRequests.filter((request) => {
    if (!request.requiredBy) return false;

    const requiredByDate = new Date(request.requiredBy);

    return !Number.isNaN(requiredByDate.getTime()) && requiredByDate > now;
  });
}

function HospitalDashboard() {
  const [hospital, setHospital] = useState(null);
  const [stats, setStats] = useState({
    activeRequests: 0,
    criticalRequests: 0,
    totalUnits: 0,
    pendingResponses: 0,
  });

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getHospitalProfile();
        setHospital(result);

        if (result?.verificationStatus !== "VERIFIED") {
          return;
        }

        setStatsLoading(true);

        try {
          const requestResult = await getMyBloodRequests();

          const allRequests = Array.isArray(requestResult) ? requestResult : [];

          const activeRequests = getActiveRequests(allRequests);

          const criticalRequests = activeRequests.filter(
            (request) => request.priority === "CRITICAL",
          ).length;

          const totalUnits = activeRequests.reduce(
            (total, request) => total + Number(request.unitsRequired || 0),
            0,
          );

          const responseResults = await Promise.allSettled(
            activeRequests.map((request) =>
              getRequestResponses(request.requestId),
            ),
          );

          const pendingResponses = responseResults.reduce((total, result) => {
            if (result.status !== "fulfilled") return total;

            const responses = Array.isArray(result.value) ? result.value : [];

            return (
              total +
              responses.filter(
                (response) => response.responseStatus === "PENDING",
              ).length
            );
          }, 0);

          setStats({
            activeRequests: activeRequests.length,
            criticalRequests,
            totalUnits,
            pendingResponses,
          });
        } catch (err) {
          setStatsError("Unable to load hospital request statistics.");
        } finally {
          setStatsLoading(false);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load hospital dashboard.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="hospital-dashboard">
        <p>Loading hospital dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="hospital-dashboard">
        <h1>Hospital Dashboard</h1>
        <p className="hospital-error">{error}</p>
      </div>
    );
  }

  const isVerified = hospital?.verificationStatus === "VERIFIED";

  const statusClass = hospital?.verificationStatus?.toLowerCase() || "unknown";

  return (
    <div className="hospital-dashboard">
      <header className="hospital-dashboard-header">
        <div>
          <h1>Hospital Dashboard</h1>
          <p>Welcome, {hospital?.hospitalName || "Hospital"}!</p>
        </div>
      </header>

      <section className="hospital-verification-card">
        <div className="verification-heading">
          <h2>Hospital Verification</h2>

          <span className={`verification-status ${statusClass}`}>
            {hospital?.verificationStatus || "UNKNOWN"}
          </span>
        </div>

        {isVerified ? (
          <p>
            Your hospital is verified. You can create blood requests and manage
            donor responses.
          </p>
        ) : (
          <>
            <p>
              Your hospital account is awaiting admin verification. Blood
              request management will become available after verification.
            </p>

            {hospital?.rejectionReason && (
              <p className="hospital-rejection-reason">
                <strong>Rejection Reason:</strong> {hospital.rejectionReason}
              </p>
            )}
          </>
        )}
      </section>

      {isVerified && (
        <>
          <section className="hospital-stats-section">
            <div className="hospital-section-heading">
              <h2>Request Overview</h2>
              <p>Summary of your hospital's blood requests.</p>
            </div>

            {statsError && <p className="hospital-error">{statsError}</p>}

            <div className="hospital-stats-grid">
              <div className="hospital-stat-card">
                <div className="hospital-stat-icon blue">
                  <ClipboardList size={23} />
                </div>

                <div>
                  <p>Active Requests</p>
                  <h3>{statsLoading ? "..." : stats.activeRequests}</h3>
                </div>
              </div>

              <div className="hospital-stat-card">
                <div className="hospital-stat-icon red">
                  <AlertTriangle size={23} />
                </div>

                <div>
                  <p>Critical Requests</p>
                  <h3>{statsLoading ? "..." : stats.criticalRequests}</h3>
                </div>
              </div>

              <div className="hospital-stat-card">
                <div className="hospital-stat-icon green">
                  <Droplets size={23} />
                </div>

                <div>
                  <p>Units Required</p>
                  <h3>{statsLoading ? "..." : stats.totalUnits}</h3>
                </div>
              </div>

              <div className="hospital-stat-card">
                <div className="hospital-stat-icon orange">
                  <Users size={23} />
                </div>

                <div>
                  <p>Pending Responses</p>
                  <h3>{statsLoading ? "..." : stats.pendingResponses}</h3>
                </div>
              </div>
            </div>
          </section>

          <section className="hospital-quick-actions">
            <h2>Quick Actions</h2>

            <div className="hospital-action-grid">
              <NavLink
                to="/hospital/create-request"
                className="hospital-action-card"
              >
                <FilePlus size={22} />
                <div>
                  <h3>Create Blood Request</h3>
                  <p>Create a new blood requirement.</p>
                </div>
              </NavLink>

              <NavLink to="/hospital/requests" className="hospital-action-card">
                <ClipboardList size={22} />
                <div>
                  <h3>Manage Blood Requests</h3>
                  <p>Find donors and track their responses.</p>
                </div>
              </NavLink>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default HospitalDashboard;
