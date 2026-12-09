
import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck, Clock, RefreshCw } from "lucide-react";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

import "../../styles/AdminNotifications.css";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadNotifications = async () => {
    try {
      setError("");

      const [notificationData, unreadData] = await Promise.all([
        getNotifications(),
        getUnreadCount(),
      ]);

      setNotifications(notificationData);
      setUnreadCount(unreadData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      setUpdating(true);

      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notificationId === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update notification.");
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setUpdating(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to mark all notifications as read.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="admin-notifications-page">
        <div className="admin-notifications-loading">
          Loading notifications...
        </div>
      </div>
    );
  }

  return (
    <div className="admin-notifications-page">
      {/* PAGE HEADER */}
      <div className="admin-notifications-header">
        <div>
          <p className="admin-notifications-subtitle">
            ADMINISTRATION / UPDATES
          </p>

          <h1>Admin Notifications</h1>

          <p>
            Stay updated with important BloodBridge administration activities.
          </p>
        </div>

        <button
          className="admin-notifications-refresh"
          onClick={loadNotifications}
          disabled={updating || loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* NOTIFICATION SUMMARY */}
      <div className="admin-notifications-summary">
        <div className="admin-notifications-summary-icon">
          <Bell size={25} />
        </div>

        <div>
          <h3>{unreadCount} Unread Notifications</h3>
          <p>You have {notifications.length} total notifications.</p>
        </div>
      </div>

      {/* SECTION HEADER */}
      <div className="admin-notifications-section-header">
        <h2>Recent Notifications</h2>

        {unreadCount > 0 && (
          <button
            className="admin-notifications-mark-all"
            onClick={handleMarkAllAsRead}
            disabled={updating}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-notifications-error">
          {error}
          <button onClick={loadNotifications} disabled={loading}>
            Try again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!error && notifications.length === 0 && (
        <div className="admin-notifications-empty">
          <div className="admin-notifications-empty-icon">
            <Bell size={35} />
          </div>

          <h3>No Notifications Yet</h3>

          <p>
            Important updates about hospital verification, donor appeals and
            BloodBridge activities will appear here.
          </p>
        </div>
      )}

      {/* NOTIFICATION LIST */}
      {!error && notifications.length > 0 && (
        <div className="admin-notifications-list">
          {notifications.map((notification) => (
            <div
              key={notification.notificationId}
              className={`admin-notification-card ${
                !notification.isRead ? "unread" : ""
              }`}
            >
              <div className="admin-notification-card-icon">
                <Bell size={20} />
              </div>

              <div className="admin-notification-card-content">
                <div className="admin-notification-card-heading">
                  <h3>{notification.title}</h3>

                  {!notification.isRead && (
                    <span className="admin-notification-unread-label">
                      Unread
                    </span>
                  )}
                </div>

                <p>{notification.message}</p>

                <div className="admin-notification-card-date">
                  <Clock size={14} />
                  <span>{formatDate(notification.createdAt)}</span>
                </div>

                {notification.notificationType && (
                  <span className="admin-notification-type">
                    {notification.notificationType.replaceAll("_", " ")}
                  </span>
                )}
              </div>

              {!notification.isRead && (
                <button
                  className="admin-notification-read-button"
                  onClick={() =>
                    handleMarkAsRead(notification.notificationId)
                  }
                  disabled={updating}
                  title="Mark as read"
                >
                  <Check size={18} />
                  <span>Mark as read</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminNotifications;