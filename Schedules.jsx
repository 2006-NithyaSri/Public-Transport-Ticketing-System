import { useEffect, useState } from "react";

function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/schedules")
      .then((response) => response.json())
      .then((data) => setSchedules(data))
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="schedules-page">
      <section className="schedules-header">
        <span className="schedules-label">TRAVEL INFORMATION</span>
        <h1>Bus Schedules</h1>
        <p>Check departure times, arrival details and plan your journey.</p>
      </section>

      <section className="schedules-content">
        <div className="schedules-heading">
          <div>
            <h2>Upcoming Services</h2>
            <p>Available bus schedule details</p>
          </div>
          <span className="schedule-count">
            {schedules.length} Schedules
          </span>
        </div>

        {loading ? (
          <div className="schedule-message">Loading schedules...</div>
        ) : schedules.length === 0 ? (
          <div className="schedule-message">
            <div className="schedule-empty-icon">🚌</div>
            <h3>No schedules available</h3>
            <p>Please check again later.</p>
          </div>
        ) : (
          <div className="schedules-grid">
            {schedules.map((schedule) => (
              <article className="schedule-modern-card" key={schedule.id}>
                <div className="schedule-card-header">
                  <div className="schedule-bus-icon">🚌</div>
                  <div>
                    <span className="schedule-route-label">BUS ROUTE</span>
                    <h3>{schedule.route_name}</h3>
                  </div>
                  <span className="schedule-live-status">Scheduled</span>
                </div>

                <div className="schedule-route-path">
                  <div className="schedule-location">
                    <span className="schedule-location-dot"></span>
                    <div>
                      <small>DEPARTURE FROM</small>
                      <strong>{schedule.source}</strong>
                      <span>{schedule.departure_time}</span>
                    </div>
                  </div>

                  <div className="schedule-path-line">
                    <span>↓</span>
                  </div>

                  <div className="schedule-location">
                    <span className="schedule-location-dot destination"></span>
                    <div>
                      <small>ARRIVAL AT</small>
                      <strong>{schedule.destination}</strong>
                      <span>{schedule.arrival_time}</span>
                    </div>
                  </div>
                </div>

                <div className="schedule-card-footer">
                  <div>
                    <small>BUS NUMBER</small>
                    <strong>{schedule.vehicle_number}</strong>
                  </div>
                  <div>
                    <small>TRAVEL DATE</small>
                    <strong>
                      {schedule.travel_date
                        ? new Date(schedule.travel_date).toLocaleDateString()
                        : "Not specified"}
                    </strong>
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

export default Schedules;

