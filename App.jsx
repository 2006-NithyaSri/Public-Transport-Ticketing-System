
import Ticket from "./pages/Ticket";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import TrackVehicle from "./pages/TrackVehicle";
import Booking from "./pages/Booking";
import FareCalculator from "./pages/FareCalculator";
import Register from "./pages/Register";
import "./App.css";

import {
  BrowserRouter,
  Routes as RouterRoutes,
  Route,
  Link,
  useNavigate,
  Navigate,
  Outlet
} from "react-router-dom";

import Home from "./pages/Home";
import Routes from "./pages/Routes";
import Login from "./pages/Login";
import Schedules from "./pages/Schedules";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function RequireRole({ role }) {
  const user = getUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function Navigation() {
  const user = getUser();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2>Public Transport</h2>

      <div className="nav-links">
        <Link to="/">Home</Link>

        {!user && <Link to="/login">Login</Link>}

        {user?.role === "passenger" && (
          <>
            <Link to="/routes">Routes</Link>
            <Link to="/schedules">Schedules</Link>
            <Link to="/fare">Fare</Link>
            <Link to="/booking">Book Ticket</Link>
            <Link to="/track">Track Vehicle</Link>
            <Link to="/notifications">Notifications</Link>
            <Link to="/ticket">My Ticket</Link>
          </>
        )}

        {user?.role === "admin" && (
          <Link to="/admin">Admin Dashboard</Link>
        )}

        {user && (
          <button onClick={logout}>Logout</button>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navigation />

      <RouterRoutes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<RequireRole role="passenger" />}>
          <Route path="/routes" element={<Routes />} />
          <Route path="/schedules" element={<Schedules />} />
          <Route path="/fare" element={<FareCalculator />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/track" element={<TrackVehicle />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/ticket" element={<Ticket />} />
        </Route>

        <Route element={<RequireRole role="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </RouterRoutes>
    </BrowserRouter>
  );
}

export default App;