import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck, Clock, RefreshCw } from "lucide-react";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

import "../../styles/NotificationsPage.css";

function NotificationsPage() {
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
      <div className="notifications-page">
        <div className="notifications-loading">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your BloodBridge activities.</p>
        </div>

        <button
          className="notifications-refresh-button"
          onClick={loadNotifications}
          disabled={updating}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">
          <Bell size={25} />
        </div>

        <div>
          <h3>{unreadCount} Unread Notifications</h3>
          <p>You have {notifications.length} total notifications.</p>
        </div>
      </div>

      <div className="notifications-section-header">
        <h2>Recent Notifications</h2>

        {unreadCount > 0 && (
          <button
            className="mark-all-button"
            onClick={handleMarkAllAsRead}
            disabled={updating}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        )}
      </div>

      {error && (
        <div className="notifications-error">
          {error}
          <button onClick={loadNotifications}>Try again</button>
        </div>
      )}

      {!error && notifications.length === 0 && (
        <div className="notifications-empty">
          <div className="notifications-empty-icon">
            <Bell size={35} />
          </div>

          <h3>No Notifications Yet</h3>
          <p>
            When there are updates about your invitations, donations or account,
            they will appear here.
          </p>
        </div>
      )}

      {!error && notifications.length > 0 && (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              key={notification.notificationId}
              className={`notification-card ${
                !notification.isRead ? "unread" : ""
              }`}
            >
              <div className="notification-card-icon">
                <Bell size={20} />
              </div>

              <div className="notification-card-content">
                <div className="notification-card-heading">
                  <h3>{notification.title}</h3>

                  {!notification.isRead && (
                    <span className="notification-unread-label">Unread</span>
                  )}
                </div>

                <p>{notification.message}</p>

                <div className="notification-card-date">
                  <Clock size={14} />
                  <span>{formatDate(notification.createdAt)}</span>
                </div>

                {notification.notificationType && (
                  <span className="notification-type">
                    {notification.notificationType.replaceAll("_", " ")}
                  </span>
                )}
              </div>

              {!notification.isRead && (
                <button
                  className="notification-read-button"
                  onClick={() => handleMarkAsRead(notification.notificationId)}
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

export default NotificationsPage;
