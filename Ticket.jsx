
import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

function Ticket() {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/ticket")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load ticket.");
        }
        return response.json();
      })
      .then((data) => {
        setTicket(data);
      })
      .catch(() => {
        setError("Unable to load your ticket. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="ticket-state">
        <div className="ticket-spinner"></div>
        <h2>Loading your ticket...</h2>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-state">
        <div className="ticket-state-icon">🎫</div>
        <h2>Ticket Unavailable</h2>
        <p>{error || "No ticket details are available."}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="ticket-page">
      <div className="ticket-page-heading">
        <span className="ticket-eyebrow">YOUR JOURNEY, MADE SIMPLE</span>
        <h1>My Ticket</h1>
        <p>Keep your QR ticket ready for validation during your journey.</p>
      </div>

      <div className="ticket-card">
        <div className="ticket-card-header">
          <div className="ticket-brand">
            <div className="ticket-brand-icon">🚌</div>
            <div>
              <h2>Public Transport</h2>
              <p>Digital Travel Pass</p>
            </div>
          </div>

          <span className="ticket-header-label">E-TICKET</span>
        </div>

        <div className="ticket-route-banner">
          <div className="ticket-stop">
            <span>FROM</span>
            <h2>{ticket.source || "Not available"}</h2>
          </div>

          <div className="ticket-route-line">
            <span>●</span>
            <div></div>
            <span>●</span>
          </div>

          <div className="ticket-stop ticket-stop-destination">
            <span>TO</span>
            <h2>{ticket.destination || "Not available"}</h2>
          </div>
        </div>

        <div className="ticket-details-grid">
          <div className="ticket-detail-item">
            <span>Ticket ID</span>
            <strong>{ticket.ticket_code || "N/A"}</strong>
          </div>

          <div className="ticket-detail-item">
            <span>Route</span>
            <strong>{ticket.route_name || "N/A"}</strong>
          </div>

          <div className="ticket-detail-item">
            <span>Passengers</span>
            <strong>{ticket.passengers ?? "N/A"}</strong>
          </div>

          <div className="ticket-detail-item">
            <span>Total Fare</span>
            <strong className="ticket-fare">
              ₹{ticket.total_fare ?? "0"}
            </strong>
          </div>
        </div>

        <div className="ticket-status-row">
          <span>Ticket Status</span>
          <span
            className={
              String(ticket.validation_status || "").toLowerCase() ===
              "validated"
                ? "ticket-status ticket-status-validated"
                : "ticket-status"
            }
          >
            {ticket.validation_status || "Pending"}
          </span>
        </div>

        <div className="ticket-qr-section">
          <div className="ticket-qr-frame">
            {ticket.ticket_code ? (
              <QRCodeCanvas
                value={String(ticket.ticket_code)}
                size={180}
                level="M"
                includeMargin
              />
            ) : (
              <p>QR code unavailable</p>
            )}
          </div>

          <h3>Scan to Validate</h3>
          <p>Present this QR code to the ticket validator.</p>
          <small>Keep your ticket details ready while travelling.</small>
        </div>

        <div className="ticket-footer">
          <span>Thank you for travelling with us.</span>
          <span>Safe Journey!</span>
        </div>
      </div>

      <div className="ticket-actions">
        <button onClick={() => window.print()}>
          Print Ticket
        </button>
      </div>
    </div>
  );
}

export default Ticket;