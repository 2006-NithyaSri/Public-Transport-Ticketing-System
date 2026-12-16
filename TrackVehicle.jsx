
import { useEffect, useState } from "react";

function TrackVehicle() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/vehicles")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load vehicle details.");
        }
        return response.json();
      })
      .then((data) => {
        setVehicles(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setError("Unable to connect to the server. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value.includes("active") || value.includes("running")) {
      return "vehicle-status-active";
    }

    if (value.includes("maintenance")) {
      return "vehicle-status-maintenance";
    }

    return "vehicle-status-inactive";
  };

  return (
    <div className="tracking-page">
      <section className="tracking-hero">
        <div className="tracking-hero-content">
          <span className="tracking-eyebrow">SMART TRANSPORT SYSTEM</span>
          <h1>Live Vehicle Tracking</h1>
          <p>
            View vehicle information, check availability, and monitor the
            current location of your public transport fleet.
          </p>
          <div className="tracking-hero-badge">
            <span className="tracking-live-dot"></span>
            Vehicle Status Overview
          </div>
        </div>

        <div className="tracking-hero-icon">🚌</div>
      </section>

      <section className="tracking-content">
        <div className="tracking-section-heading">
          <div>
            <h2>Available Vehicles</h2>
            <p>Vehicle details and current status</p>
          </div>

          <div className="tracking-count">
            {vehicles.length} {vehicles.length === 1 ? "Vehicle" : "Vehicles"}
          </div>
        </div>

        {loading && (
          <div className="tracking-message">
            <div className="tracking-spinner"></div>
            <p>Loading vehicle details...</p>
          </div>
        )}

        {!loading && error && (
          <div className="tracking-message tracking-error">
            <h3>Unable to load vehicles</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && vehicles.length === 0 && (
          <div className="tracking-message">
            <div className="tracking-empty-icon">🚌</div>
            <h3>No vehicles found</h3>
            <p>Vehicle information will appear here when available.</p>
          </div>
        )}

        {!loading && !error && vehicles.length > 0 && (
          <div className="tracking-grid">
            {vehicles.map((vehicle) => (
              <article className="tracking-card" key={vehicle.id}>
                <div className="tracking-card-top">
                  <div className="tracking-bus-icon">🚌</div>
                  <span className={getStatusClass(vehicle.status)}>
                    <span className="tracking-status-dot"></span>
                    {vehicle.status || "Unknown"}
                  </span>
                </div>

                <h3>{vehicle.vehicle_number || "Vehicle"}</h3>
                <p className="tracking-card-subtitle">Fleet vehicle</p>

                <div className="tracking-detail">
                  <span className="tracking-detail-icon">🚍</span>
                  <div>
                    <span>Vehicle Type</span>
                    <strong>{vehicle.vehicle_type || "Not available"}</strong>
                  </div>
                </div>

                <div className="tracking-detail">
                  <span className="tracking-detail-icon">👥</span>
                  <div>
                    <span>Passenger Capacity</span>
                    <strong>
                      {vehicle.capacity ?? "Not available"} seats
                    </strong>
                  </div>
                </div>

                <div className="tracking-location">
                  <span className="tracking-location-icon">📍</span>
                  <div>
                    <span>Current Location</span>
                    <strong>
                      {vehicle.current_location || "Location unavailable"}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="tracking-note">
          <span>ℹ️</span>
          <p>
            Vehicle locations and status depend on the information returned
            by the backend. Live GPS updates are not provided by this page
            unless connected to a live tracking service.
          </p>
        </div>
      </section>
    </div>
  );
}

export default TrackVehicle;