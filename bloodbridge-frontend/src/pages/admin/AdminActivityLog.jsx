import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { getAdminActivityLogs } from "../../services/adminService";
import "../../styles/AdminActivityLog.css";

function AdminActivityLog() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminActivityLogs();
      setActivities(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load activity logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="activity-log-page">
      {/* PAGE HEADER */}
      <div className="activity-log-header">
        <div>
          <p className="activity-log-subtitle">ADMINISTRATION / AUDIT</p>

          <h1>Admin Activity Log</h1>

          <p>Review important actions performed in BloodBridge.</p>
        </div>

        <button
          className="activity-refresh-btn"
          onClick={fetchActivities}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ACTIVITY SUMMARY */}
      <div className="activity-summary">
        <Activity size={22} />

        <div>
          <h3>{activities.length}</h3>
          <p>Recorded Activities</p>
        </div>
      </div>

      {/* ACTIVITY CONTENT */}
      {loading ? (
        <p className="activity-message">Loading activity logs...</p>
      ) : error ? (
        <p className="activity-error">{error}</p>
      ) : activities.length === 0 ? (
        <p className="activity-message">No activity records found.</p>
      ) : (
        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Admin</th>
                <th>Action</th>
                <th>Entity Type</th>
                <th>Entity ID</th>
              </tr>
            </thead>

            <tbody>
              {activities.map((activity) => (
                <tr key={activity.logId}>
                  <td>{formatDate(activity.createdAt)}</td>

                  <td>
                    <strong>{activity.adminName}</strong>
                    <small>{activity.adminEmail}</small>
                  </td>

                  <td>{activity.action}</td>
                  <td>{activity.entityType || "—"}</td>
                  <td>{activity.entityId ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminActivityLog;
