
import { useEffect, useState } from "react";

function Booking() {
  const [routes, setRoutes] = useState([]);
  const [route, setRoute] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [routeError, setRouteError] = useState("");

  useEffect(() => {
    async function loadRoutes() {
      try {
        const response = await fetch("http://localhost:5000/api/routes");

        if (!response.ok) {
          throw new Error("Unable to load routes.");
        }

        const data = await response.json();
        setRoutes(data);
      } catch (error) {
        setRouteError(
          "Unable to load routes. Please check the backend server."
        );
      } finally {
        setRoutesLoading(false);
      }
    }

    loadRoutes();
  }, []);

  const bookTicket = async () => {
    if (!route || !date || Number(passengers) < 1) {
      setMessage("Please fill all details.");
      setMessageType("error");
      return;
    }

    let loggedInUser = null;

    try {
      loggedInUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      loggedInUser = null;
    }

    if (
      !loggedInUser ||
      loggedInUser.role !== "passenger" ||
      !loggedInUser.id
    ) {
      setMessage("Please login as a passenger before booking.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          route,
          date,
          passengers: Number(passengers),
          userId: loggedInUser.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || data.error || "Booking failed. Please try again."
        );
        setMessageType("error");
        return;
      }

      const selectedRoute = routes.find(
        (item) => String(item.id) === String(route)
      );

      const bookingMessage =
        `${data.message} | Booking ID: ${data.bookingId} | ` +
        `Ticket: ${data.ticketCode} | ` +
        `Route: ${selectedRoute?.route_name || route} | ` +
        `Total Fare: ₹${data.totalFare}`;

      if (data.emailSent) {
        setMessage(
          `${bookingMessage} | Confirmation email sent to your registered email.`
        );
        setMessageType("success");
      } else {
        setMessage(
          `${bookingMessage} | Booking saved, but confirmation email was not sent. Check backend email settings.`
        );
        setMessageType("warning");
      }
    } catch (error) {
      setMessage("Booking failed. Please check the backend server.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  return (
    <div className="booking-page">
      <section className="booking-banner">
        <span>QUICK • EASY • CONVENIENT</span>
        <h1>Book Your Journey</h1>
        <p>
          Choose your route, select your travel date and reserve your ticket.
        </p>
      </section>

      <div className="booking-layout">
        <section className="booking-form-card">
          <div className="booking-card-heading">
            <div className="booking-heading-icon">🎫</div>
            <div>
              <h2>Passenger Booking</h2>
              <p>Enter your trip details below</p>
            </div>
          </div>

          <div className="booking-field">
            <label htmlFor="booking-route">Select Bus Route</label>
            <select
              id="booking-route"
              value={route}
              onChange={(e) => {
                setRoute(e.target.value);
                setMessage("");
                setMessageType("");
              }}
              disabled={routesLoading || routes.length === 0}
              required
            >
              <option value="">
                {routesLoading ? "Loading routes..." : "Choose your route"}
              </option>

              {routes.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.route_name} — {item.source} to {item.destination}
                </option>
              ))}
            </select>

            {routeError && <p role="alert">{routeError}</p>}

            {!routesLoading && !routeError && routes.length === 0 && (
              <p>No routes are currently available.</p>
            )}
          </div>

          <div className="booking-field">
            <label htmlFor="booking-date">Travel Date</label>
            <input
              id="booking-date"
              type="date"
              min={localToday}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="booking-field">
            <label htmlFor="booking-passengers">Number of Passengers</label>
            <select
              id="booking-passengers"
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6].map((number) => (
                <option key={number} value={number}>
                  {number} {number === 1 ? "Passenger" : "Passengers"}
                </option>
              ))}
            </select>
          </div>

          <button
            className="booking-submit-btn"
            onClick={bookTicket}
            disabled={loading || routesLoading || routes.length === 0}
          >
            {loading ? "Processing Booking..." : "Confirm Booking →"}
          </button>

          {message && (
            <div
              className={`booking-message ${messageType}`}
              role="status"
            >
              {message}
            </div>
          )}
        </section>

        <aside className="booking-info-card">
          <div className="booking-info-art">🚌</div>
          <h2>Your journey starts here</h2>
          <p>Plan your travel in a few simple steps.</p>

          <div className="booking-benefit">
            <span>✓</span>
            <div>
              <strong>Easy Booking</strong>
              <p>Choose a route and travel date.</p>
            </div>
          </div>

          <div className="booking-benefit">
            <span>✓</span>
            <div>
              <strong>Fare Details</strong>
              <p>View your booking fare after confirmation.</p>
            </div>
          </div>

          <div className="booking-benefit">
            <span>✓</span>
            <div>
              <strong>Digital Ticket</strong>
              <p>Access your ticket after successful booking.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Booking;
