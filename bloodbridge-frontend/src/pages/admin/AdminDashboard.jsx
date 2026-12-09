import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Hospital,
  Clock,
  Droplet,
  ClipboardCheck,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getAdminDashboardStats } from "../../services/adminService";

import "../../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({
    totalDonors: 0,
    totalHospitals: 0,
    pendingHospitals: 0,
    pendingAppeals: 0,
    completedDonations: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardStats();
  }, []);

  async function loadDashboardStats() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminDashboardStats();
      setStats(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard statistics.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const dashboardCards = [
    {
      title: "Total Donors",
      value: stats.totalDonors,
      description: "Registered donors",
      icon: Users,
      color: "blue",
      path: "/admin/donors",
    },
    {
      title: "Total Hospitals",
      value: stats.totalHospitals,
      description: "Registered hospitals",
      icon: Hospital,
      color: "purple",
      path: "/admin/hospital-management",
    },
    {
      title: "Pending Hospitals",
      value: stats.pendingHospitals,
      description: "Awaiting verification",
      icon: Clock,
      color: "orange",
      path: "/admin/hospitals",
    },
    {
      title: "Completed Donations",
      value: stats.completedDonations,
      description: "Verified donation records",
      icon: Droplet,
      color: "red",
      path: "/admin/donations",
    },
    {
      title: "Pending Appeals",
      value: stats.pendingAppeals,
      description: "Awaiting admin review",
      icon: ClipboardCheck,
      color: "green",
      path: "/admin/appeals",
    },
  ];

  const quickActions = [
    {
      title: "Verify Hospitals",
      description: "Review pending hospital registrations.",
      path: "/admin/hospitals",
    },
    {
      title: "Manage Donors",
      description: "View and manage registered donors.",
      path: "/admin/donors",
    },
    {
      title: "Review Appeals",
      description: "Review donor explanations for no-shows.",
      path: "/admin/appeals",
    },
    {
      title: "View Activity Logs",
      description: "Track administrative activities.",
      path: "/admin/activity-logs",
    },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.fullName || "Administrator"}!</p>
        </div>

        <button className="admin-logout" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="admin-welcome-panel">
        <div>
          <span className="admin-welcome-label">
            BLOODBRIDGE ADMINISTRATION
          </span>
          <h2>System Overview</h2>
          <p>
            Manage donors, verify hospitals and monitor donation activities from
            one place.
          </p>
        </div>
      </section>

      <section className="admin-section dashboard-overview">
        <div className="admin-section-heading">
          <div>
            <h2>Platform Statistics</h2>
            <p>Current overview of BloodBridge registrations and activities.</p>
          </div>

          <button
            className="dashboard-refresh-btn"
            onClick={loadDashboardStats}
            disabled={loading}
          >
            <RefreshCw size={15} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && <div className="admin-error">{error}</div>}

        {loading ? (
          <p className="admin-info">Loading dashboard statistics...</p>
        ) : (
          <div className="dashboard-stats-grid">
            {dashboardCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  className="dashboard-stat-card"
                  key={card.title}
                  onClick={() => navigate(card.path)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(card.path);
                    }
                  }}
                >
                  <div className="dashboard-stat-top">
                    <div className={`dashboard-stat-icon ${card.color}`}>
                      <Icon size={23} />
                    </div>
                    <ArrowRight size={17} className="dashboard-card-arrow" />
                  </div>

                  <h3>{card.title}</h3>
                  <strong>{card.value}</strong>
                  <p>{card.description}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="admin-section dashboard-quick-actions">
        <div className="admin-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Frequently used administration sections.</p>
          </div>
        </div>

        <div className="quick-actions-grid">
          {quickActions.map((action) => (
            <button
              className="quick-action-card"
              key={action.title}
              onClick={() => navigate(action.path)}
            >
              <div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
