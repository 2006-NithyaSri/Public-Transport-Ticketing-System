
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Routes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/routes")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch routes");
        }
        return response.json();
      })
      .then((data) => {
        setRoutes(data);
        setError("");
      })
      .catch(() => {
        setError("Unable to load routes. Please check the backend server.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const distances = routes
    .map((route) => Number(route.distance))
    .filter(Number.isFinite);

  const fares = routes
    .map((route) => Number(route.fare))
    .filter(Number.isFinite);

  const distanceRange =
    distances.length > 0
      ? `${Math.min(...distances)}–${Math.max(...distances)} km`
      : "—";

  const fareRange =
    fares.length > 0
      ? `₹${Math.min(...fares)}–₹${Math.max(...fares)}`
      : "—";

  return (
    <div className="routes-page">
      <section className="routes-header">
        <span>TRAVEL PLANNER</span>
        <h1>Explore Available Routes</h1>
        <p>Find your route, check the distance and plan your journey.</p>
      </section>

      <section className="routes-content">
        <div className="routes-summary">
          <div>
            <strong>{routes.length}</strong>
            <span>Available Routes</span>
          </div>

          <div>
            <strong>{distanceRange}</strong>
            <span>Route Distances</span>
          </div>

          <div>
            <strong>{fareRange}</strong>
            <span>Fare Range</span>
          </div>
        </div>

        {loading && (
          <p>Loading routes...</p>
        )}

        {error && (
          <p className="routes-error">{error}</p>
        )}

        {!loading && !error && routes.length === 0 && (
          <p>No routes are currently available.</p>
        )}

        {!loading && !error && (
          <div className="routes-grid">
            {routes.map((route) => (
              <article className="routes-modern-card" key={route.id}>
                <div className="routes-card-top">
                  <span className="routes-number">
                    {route.route_name}
                  </span>
                  <span className="routes-status">
                    ● Listed
                  </span>
                </div>

                <div className="routes-journey">
                  <div className="routes-stop">
                    <span className="routes-dot start"></span>
                    <div>
                      <small>FROM</small>
                      <h3>{route.source}</h3>
                    </div>
                  </div>

                  <div className="routes-connector">
                    <span>{Number(route.distance)} km</span>
                  </div>

                  <div className="routes-stop">
                    <span className="routes-dot end"></span>
                    <div>
                      <small>TO</small>
                      <h3>{route.destination}</h3>
                    </div>
                  </div>
                </div>

                <div className="routes-card-bottom">
                  <div>
                    <small>Starting fare</small>
                    <strong>
                      ₹{Number(route.fare).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link
                    to="/schedules"
                    className="routes-schedule-btn"
                  >
                    View Schedule →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Routes;
