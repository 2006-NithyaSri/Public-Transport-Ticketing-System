
import { useEffect, useState } from "react";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/notifications")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load notifications.");
        }
        return response.json();
      })
      .then((data) => {
        setNotifications(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setError("Could not connect to the server. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="notifications-page">
      <section className="notifications-hero">
        <div>
          <span className="notifications-eyebrow">STAY INFORMED</span>
          <h1>Notifications</h1>
          <p>
            Stay updated with your transport alerts, schedule changes,
            and important travel information.
          </p>
        </div>
        <div className="notifications-hero-icon">🔔</div>
      </section>

      <section className="notifications-content">
        <div className="notifications-heading">
          <div>
            <h2>Recent Updates</h2>
            <p>Your latest transport notifications</p>
          </div>
          <span className="notifications-count">
            {notifications.length} Updates
          </span>
        </div>

        {loading && (
          <div className="notifications-state">
            <div className="notifications-spinner"></div>
            <p>Loading notifications...</p>
          </div>
        )}

        {!loading && error && (
          <div className="notifications-state notifications-error">
            <h3>Unable to load notifications</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="notifications-state">
            <div className="notifications-empty-icon">🔔</div>
            <h3>No notifications yet</h3>
            <p>
              You’re all caught up. New transport updates will appear here.
            </p>
          </div>
        )}

        {!loading && !error && notifications.length > 0 && (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <article className="notification-card" key={notification.id}>
                <div className="notification-icon">📢</div>

                <div className="notification-body">
                  <div className="notification-title-row">
                    <h3>
                      {notification.notification_type || "Transport Update"}
                    </h3>
                    <span className="notification-label">Update</span>
                  </div>

                  <p className="notification-message">
                    {notification.message}
                  </p>

                  <div className="notification-date">
                    <span>🕒</span>
                    <span>
                      {notification.created_at
                        ? new Date(notification.created_at).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Notifications;