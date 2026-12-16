
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loginUser = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password,
          role
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed. Check your credentials.");
        return;
      }

      if (!data.user || data.user.role !== role || !data.user.id) {
        setMessage("Unable to verify your account details.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));

      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      setMessage("Login failed. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-login-page">
      <header className="role-brand">
        <div className="role-brand-icon">🚌</div>
        <div>
          <h2>Public Transport</h2>
          <p>Safe · Smart · Connected</p>
        </div>
      </header>

      {!role ? (
        <div className="role-login-container">
          <span className="role-eyebrow">WELCOME BACK</span>
          <h1>Login to Continue</h1>
          <p className="role-subtitle">
            Choose how you want to access the system.
          </p>

          <div className="role-options">
            <button
              type="button"
              className="role-card admin-card"
              onClick={() => {
                setRole("admin");
                setMessage("");
              }}
            >
              <span className="role-icon">A</span>
              <h2>Login as Admin</h2>
              <p>Manage routes, schedules, vehicles and reports.</p>
              <span className="role-action">Continue →</span>
            </button>

            <button
              type="button"
              className="role-card passenger-card"
              onClick={() => {
                setRole("passenger");
                setMessage("");
              }}
            >
              <span className="role-icon">P</span>
              <h2>Login as Passenger</h2>
              <p>Explore routes, book tickets and access your ticket.</p>
              <span className="role-action">Continue →</span>
            </button>
          </div>

          <Link className="role-back-link" to="/">
            ← Back to Home
          </Link>
        </div>
      ) : (
        <div className={`role-form-card ${role}`}>
          <button
            type="button"
            className="role-back-button"
            onClick={() => {
              setRole("");
              setMessage("");
              setEmail("");
              setPassword("");
            }}
          >
            ← Change role
          </button>

          <span className="role-icon">
            {role === "admin" ? "A" : "P"}
          </span>

          <h1>{role === "admin" ? "Admin Login" : "Passenger Login"}</h1>
          <p className="role-subtitle">Enter your login credentials</p>

          <form onSubmit={loginUser}>
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              className="role-submit-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Logging in..."
                : `Login as ${role === "admin" ? "Admin" : "Passenger"} →`}
            </button>
          </form>

          {message && (
            <p className="role-message" role="status">
              {message}
            </p>
          )}

          {role === "passenger" && (
            <p className="role-register">
              New passenger? <Link to="/register">Create an account</Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Login;
