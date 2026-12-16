
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-badge">SMART PUBLIC TRANSPORT</span>

          <h1>
            Your Journey,
            <br />
            <span>Made Simple.</span>
          </h1>

          <p>
            Book your tickets, explore routes, check schedules and
            track your vehicle — all in one place.
          </p>

          <div className="home-actions">
            <Link to="/booking" className="home-primary-btn">
              Book a Ticket →
            </Link>

            <Link to="/routes" className="home-secondary-btn">
              Explore Routes
            </Link>
          </div>

          <div className="home-trust">
            <span>✓ Easy booking</span>
            <span>✓ Route information</span>
            <span>✓ QR tickets</span>
          </div>
        </div>

        <div className="home-visual">
          <div className="home-bus-circle">
            <div className="home-bus-icon">🚌</div>
          </div>
          <div className="home-floating-card">
            <span className="home-live-dot"></span>
            <div>
              <strong>Travel made easier</strong>
              <p>Plan your next journey</p>
            </div>
          </div>
          <div className="home-route-decoration">
            <span>●</span>
            <div></div>
            <span>●</span>
          </div>
        </div>
      </section>

      <section className="home-features">
        <div className="home-section-heading">
          <span>EVERYTHING YOU NEED</span>
          <h2>Travel smarter, every day.</h2>
          <p>Useful transport services in one convenient place.</p>
        </div>

        <div className="home-feature-grid">
          <Link to="/routes" className="home-feature-card">
            <div className="home-feature-icon blue">↗</div>
            <h3>Explore Routes</h3>
            <p>Find routes and view your journey details.</p>
            <span>View routes →</span>
          </Link>

          <Link to="/schedules" className="home-feature-card">
            <div className="home-feature-icon teal">◷</div>
            <h3>Bus Schedules</h3>
            <p>Check available services and timings.</p>
            <span>Check schedules →</span>
          </Link>

          <Link to="/fare" className="home-feature-card">
            <div className="home-feature-icon purple">₹</div>
            <h3>Fare Calculator</h3>
            <p>Estimate the fare for your journey.</p>
            <span>Calculate fare →</span>
          </Link>

          <Link to="/track" className="home-feature-card">
            <div className="home-feature-icon orange">⌖</div>
            <h3>Track Vehicle</h3>
            <p>View available vehicle tracking information.</p>
            <span>Track vehicle →</span>
          </Link>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <h2>Ready for your next journey?</h2>
          <p>Book your ticket and keep your travel details organised.</p>
        </div>
        <Link to="/booking" className="home-primary-btn">
          Book Now →
        </Link>
      </section>

      <footer className="home-footer">
        <strong>Public Transport</strong>
        <p>Smart Travel · Easy Booking · Better Journeys</p>
      </footer>
    </div>
  );
}

export default Home;