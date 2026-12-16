
import { useState } from "react";
import { Link } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const registerUser = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, phone, password })
      });

      const data = await response.json();
      setMessage(data.message || data.error || "Registration completed.");
    } catch (error) {
      setMessage("Registration failed. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <section className="register-banner">
        <span>JOIN US TODAY</span>
        <h1>Create Your Account</h1>
        <p>Register to make your public transport journeys easier.</p>
      </section>

      <div className="register-layout">
        <section className="register-form-card">
          <div className="register-icon">👤</div>
          <h2>Passenger Registration</h2>
          <p className="register-description">
            Enter your details to get started.
          </p>

          <div className="register-field">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              placeholder="Enter your name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-phone">Phone Number</label>
            <input
              id="register-phone"
              type="tel"
              placeholder="Enter your phone number"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-password">Create Password</label>
            <input
              id="register-password"
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            className="register-submit-btn"
            onClick={registerUser}
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account →"}
          </button>

          {message && (
            <p className="register-message" role="status">
              {message}
            </p>
          )}

          <p className="register-login-link">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </section>

        <aside className="register-side-card">
          <div className="register-bus-art">🚌</div>
          <h2>Your journey, simplified.</h2>
          <p>Manage your travel with convenient digital transport services.</p>

          <div className="register-benefit">
            <span>✓</span> Quick ticket booking
          </div>
          <div className="register-benefit">
            <span>✓</span> Route and schedule information
          </div>
          <div className="register-benefit">
            <span>✓</span> Digital ticket access
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Register;
