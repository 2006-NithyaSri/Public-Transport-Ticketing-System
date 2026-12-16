
import { useEffect, useState } from "react";

const API = "http://localhost:5000";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [data, setData] = useState({
    totalRoutes: 0,
    totalBookings: 0,
    totalVehicles: 0,
    totalRevenue: 0
  });

  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [vehicleForm, setVehicleForm] = useState({
    vehicle_number: "",
    vehicle_type: "",
    capacity: "",
    status: "Available"
  });
  const [editingVehicle, setEditingVehicle] = useState(null);

  const [routeForm, setRouteForm] = useState({
    route_name: "",
    source: "",
    destination: "",
    distance: "",
    fare: ""
  });
  const [editingRoute, setEditingRoute] = useState(null);

  const [scheduleForm, setScheduleForm] = useState({
    route_id: "",
    vehicle_id: "",
    departure_time: "",
    arrival_time: "",
    travel_date: ""
  });

  async function request(url, options = {}) {
    const response = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Request failed"
      );
    }

    return result;
  }

  async function loadAll() {
    setLoading(true);
    setError("");

    try {
      const [
        dashboard,
        vehicleList,
        routeList,
        passengerList,
        scheduleList
      ] = await Promise.all([
        request("/api/admin/dashboard"),
        request("/api/vehicles"),
        request("/api/routes"),
        request("/api/admin/passengers"),
        request("/api/schedules")
      ]);

      setData(dashboard);
      setVehicles(vehicleList);
      setRoutes(routeList);
      setPassengers(passengerList);
      setSchedules(scheduleList);
    } catch (err) {
      setError(
        err.message ||
          "Unable to load admin information. Check the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function updateVehicleField(event) {
    setVehicleForm({
      ...vehicleForm,
      [event.target.name]: event.target.value
    });
  }

  function updateRouteField(event) {
    setRouteForm({
      ...routeForm,
      [event.target.name]: event.target.value
    });
  }

  function updateScheduleField(event) {
    setScheduleForm({
      ...scheduleForm,
      [event.target.name]: event.target.value
    });
  }

  async function saveVehicle(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const url = editingVehicle
        ? `/api/vehicles/${editingVehicle}`
        : "/api/vehicles";

      await request(url, {
        method: editingVehicle ? "PUT" : "POST",
        body: JSON.stringify({
          ...vehicleForm,
          capacity: Number(vehicleForm.capacity)
        })
      });

      setMessage(
        editingVehicle
          ? "Bus updated successfully."
          : "Bus added successfully."
      );

      setVehicleForm({
        vehicle_number: "",
        vehicle_type: "",
        capacity: "",
        status: "Available"
      });
      setEditingVehicle(null);

      await loadAll();
    } catch (err) {
      setError(err.message || "Unable to save bus.");
    }
  }

  function editVehicle(vehicle) {
    setEditingVehicle(vehicle.id);

    setVehicleForm({
      vehicle_number: vehicle.vehicle_number || "",
      vehicle_type: vehicle.vehicle_type || "",
      capacity: String(vehicle.capacity ?? ""),
      status: vehicle.status || "Available"
    });

    setActiveTab("Buses");
    setMessage("");
    setError("");
  }

  async function deactivateVehicle(vehicle) {
    const confirmed = window.confirm(
      `Mark bus ${vehicle.vehicle_number} as Inactive?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await request(`/api/vehicles/${vehicle.id}`, {
        method: "PUT",
        body: JSON.stringify({
          vehicle_number: vehicle.vehicle_number,
          vehicle_type: vehicle.vehicle_type || "",
          capacity: Number(vehicle.capacity),
          status: "Inactive"
        })
      });

      setMessage("Bus marked as inactive.");
      await loadAll();
    } catch (err) {
      setError(err.message || "Unable to update bus.");
    }
  }

  async function saveRoute(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const url = editingRoute
        ? `/api/routes/${editingRoute}`
        : "/api/routes";

      await request(url, {
        method: editingRoute ? "PUT" : "POST",
        body: JSON.stringify({
          ...routeForm,
          distance: Number(routeForm.distance),
          fare: Number(routeForm.fare)
        })
      });

      setMessage(
        editingRoute
          ? "Route updated successfully."
          : "Route added successfully."
      );

      setRouteForm({
        route_name: "",
        source: "",
        destination: "",
        distance: "",
        fare: ""
      });
      setEditingRoute(null);

      await loadAll();
    } catch (err) {
      setError(err.message || "Unable to save route.");
    }
  }

  function editRoute(route) {
    setEditingRoute(route.id);

    setRouteForm({
      route_name: route.route_name || "",
      source: route.source || "",
      destination: route.destination || "",
      distance: String(route.distance ?? ""),
      fare: String(route.fare ?? "")
    });

    setActiveTab("Routes");
    setMessage("");
    setError("");
  }

  async function saveSchedule(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (
      !scheduleForm.route_id ||
      !scheduleForm.vehicle_id ||
      !scheduleForm.departure_time ||
      !scheduleForm.arrival_time ||
      !scheduleForm.travel_date
    ) {
      setError("Please complete all schedule fields.");
      return;
    }

    try {
      await request("/api/schedules", {
        method: "POST",
        body: JSON.stringify({
          route_id: Number(scheduleForm.route_id),
          vehicle_id: Number(scheduleForm.vehicle_id),
          departure_time: scheduleForm.departure_time,
          arrival_time: scheduleForm.arrival_time,
          travel_date: scheduleForm.travel_date
        })
      });

      setMessage("Schedule added successfully.");

      setScheduleForm({
        route_id: "",
        vehicle_id: "",
        departure_time: "",
        arrival_time: "",
        travel_date: ""
      });

      await loadAll();
    } catch (err) {
      setError(err.message || "Unable to add schedule.");
    }
  }

  function cancelEdit() {
    setEditingVehicle(null);
    setVehicleForm({
      vehicle_number: "",
      vehicle_type: "",
      capacity: "",
      status: "Available"
    });

    setEditingRoute(null);
    setRouteForm({
      route_name: "",
      source: "",
      destination: "",
      distance: "",
      fare: ""
    });

    setMessage("");
    setError("");
  }

  const stats = [
    {
      title: "Total Routes",
      value: data.totalRoutes,
      icon: "↗",
      color: "blue"
    },
    {
      title: "Total Bookings",
      value: data.totalBookings,
      icon: "▣",
      color: "teal"
    },
    {
      title: "Total Buses",
      value: data.totalVehicles,
      icon: "▰",
      color: "purple"
    },
    {
      title: "Total Passengers",
      value: passengers.length,
      icon: "👥",
      color: "orange"
    },
    {
      title: "Total Revenue",
      value: `₹${Number(
        data.totalRevenue || 0
      ).toLocaleString("en-IN")}`,
      icon: "₹",
      color: "green"
    }
  ];

  const tabs = [
    "Overview",
    "Buses",
    "Routes",
    "Schedules",
    "Passengers",
    "Reports"
  ];

  function displayDate(value) {
    if (!value) return "—";
    return String(value).slice(0, 10);
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">
            TRANSPORT ADMINISTRATION
          </span>
          <h1>Admin Dashboard</h1>
          <p>
            Manage buses, routes, schedules, passengers and reports.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={loadAll}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </header>

      <nav className="admin-tabs">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => {
              setActiveTab(tab);
              setError("");
              setMessage("");
            }}
          >
            {tab}
          </button>
        ))}
      </nav>

      {message && (
        <div className="admin-success">{message}</div>
      )}

      {error && (
        <div className="admin-error">
          {error}
          <button type="button" onClick={loadAll}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="admin-loading">
          Loading admin information...
        </div>
      ) : (
        <>
          {(activeTab === "Overview" ||
            activeTab === "Reports") && (
            <section>
              <div className="admin-section-heading">
                <div>
                  <h2>
                    {activeTab === "Reports"
                      ? "Reports & Statistics"
                      : "System Overview"}
                  </h2>
                  <p>
                    Summary of information stored in the transport
                    system.
                  </p>
                </div>
              </div>

              <div className="admin-stats-grid">
                {stats.map((stat) => (
                  <article
                    className="admin-stat-card"
                    key={stat.title}
                  >
                    <div
                      className={`admin-stat-icon ${stat.color}`}
                    >
                      {stat.icon}
                    </div>
                    <p className="admin-stat-title">
                      {stat.title}
                    </p>
                    <h2>{stat.value}</h2>
                  </article>
                ))}
              </div>

              <div className="admin-overview-card">
                <h3>Management Modules</h3>
                <p>
                  Use the tabs above to manage buses and routes,
                  create schedules, view registered passengers,
                  and review the system statistics.
                </p>
              </div>
            </section>
          )}

          {activeTab === "Buses" && (
            <section>
              <div className="admin-section-heading">
                <div>
                  <h2>Bus Management</h2>
                  <p>
                    Add buses, view bus details, or update bus status.
                  </p>
                </div>
              </div>

              <form
                className="admin-form"
                onSubmit={saveVehicle}
              >
                <h3>
                  {editingVehicle ? "Edit Bus" : "Add New Bus"}
                </h3>

                <div className="admin-form-grid">
                  <label>
                    Bus Number
                    <input
                      name="vehicle_number"
                      value={vehicleForm.vehicle_number}
                      onChange={updateVehicleField}
                      placeholder="e.g. TN 58 AB 1234"
                      required
                    />
                  </label>

                  <label>
                    Bus Type
                    <input
                      name="vehicle_type"
                      value={vehicleForm.vehicle_type}
                      onChange={updateVehicleField}
                      placeholder="e.g. Ordinary / Express"
                    />
                  </label>

                  <label>
                    Passenger Capacity
                    <input
                      type="number"
                      name="capacity"
                      value={vehicleForm.capacity}
                      onChange={updateVehicleField}
                      min="1"
                      required
                    />
                  </label>

                  <label>
                    Status
                    <select
                      name="status"
                      value={vehicleForm.status}
                      onChange={updateVehicleField}
                    >
                      <option value="Available">Available</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Maintenance">
                        Maintenance
                      </option>
                    </select>
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="admin-primary-btn"
                  >
                    {editingVehicle ? "Update Bus" : "Add Bus"}
                  </button>

                  {editingVehicle && (
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-table-wrapper">
                <h3>Bus List ({vehicles.length})</h3>

                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bus Number</th>
                      <th>Bus Type</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {vehicles.map((vehicle) => (
                      <tr key={vehicle.id}>
                        <td>{vehicle.id}</td>
                        <td>{vehicle.vehicle_number}</td>
                        <td>{vehicle.vehicle_type || "—"}</td>
                        <td>{vehicle.capacity}</td>
                        <td>{vehicle.status || "—"}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              onClick={() => editVehicle(vehicle)}
                            >
                              Edit
                            </button>

                            {vehicle.status !== "Inactive" && (
                              <button
                                type="button"
                                onClick={() =>
                                  deactivateVehicle(vehicle)
                                }
                              >
                                Deactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {vehicles.length === 0 && (
                      <tr>
                        <td colSpan="6">No buses found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "Routes" && (
            <section>
              <div className="admin-section-heading">
                <div>
                  <h2>Route Management</h2>
                  <p>
                    Add routes or update existing route details.
                  </p>
                </div>
              </div>

              <form className="admin-form" onSubmit={saveRoute}>
                <h3>
                  {editingRoute ? "Edit Route" : "Add New Route"}
                </h3>

                <div className="admin-form-grid">
                  <label>
                    Route Name
                    <input
                      name="route_name"
                      value={routeForm.route_name}
                      onChange={updateRouteField}
                      placeholder="e.g. Route 104"
                      required
                    />
                  </label>

                  <label>
                    Source
                    <input
                      name="source"
                      value={routeForm.source}
                      onChange={updateRouteField}
                      placeholder="Starting location"
                      required
                    />
                  </label>

                  <label>
                    Destination
                    <input
                      name="destination"
                      value={routeForm.destination}
                      onChange={updateRouteField}
                      placeholder="Destination"
                      required
                    />
                  </label>

                  <label>
                    Distance (km)
                    <input
                      type="number"
                      name="distance"
                      value={routeForm.distance}
                      onChange={updateRouteField}
                      min="0.1"
                      step="0.1"
                      required
                    />
                  </label>

                  <label>
                    Fare (₹)
                    <input
                      type="number"
                      name="fare"
                      value={routeForm.fare}
                      onChange={updateRouteField}
                      min="0"
                      step="0.01"
                      required
                    />
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="admin-primary-btn"
                  >
                    {editingRoute ? "Update Route" : "Add Route"}
                  </button>

                  {editingRoute && (
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-table-wrapper">
                <h3>Route List ({routes.length})</h3>

                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Route</th>
                      <th>Source</th>
                      <th>Destination</th>
                      <th>Distance</th>
                      <th>Fare</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {routes.map((route) => (
                      <tr key={route.id}>
                        <td>{route.id}</td>
                        <td>{route.route_name}</td>
                        <td>{route.source}</td>
                        <td>{route.destination}</td>
                        <td>{route.distance} km</td>
                        <td>₹{route.fare}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => editRoute(route)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}

                    {routes.length === 0 && (
                      <tr>
                        <td colSpan="7">No routes found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "Schedules" && (
            <section>
              <div className="admin-section-heading">
                <div>
                  <h2>Schedule Management</h2>
                  <p>
                    Assign buses to routes and set travel timings.
                  </p>
                </div>
              </div>

              <form
                className="admin-form"
                onSubmit={saveSchedule}
              >
                <h3>Add New Schedule</h3>

                <div className="admin-form-grid">
                  <label>
                    Route
                    <select
                      name="route_id"
                      value={scheduleForm.route_id}
                      onChange={updateScheduleField}
                      required
                    >
                      <option value="">Select route</option>
                      {routes.map((route) => (
                        <option key={route.id} value={route.id}>
                          {route.route_name} — {route.source} to{" "}
                          {route.destination}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Bus Number
                    <select
                      name="vehicle_id"
                      value={scheduleForm.vehicle_id}
                      onChange={updateScheduleField}
                      required
                    >
                      <option value="">Select bus</option>
                      {vehicles
                        .filter(
                          (vehicle) =>
                            String(vehicle.status).toLowerCase() ===
                            "available"
                        )
                        .map((vehicle) => (
                          <option key={vehicle.id} value={vehicle.id}>
                            {vehicle.vehicle_number}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label>
                    Departure Time
                    <input
                      type="time"
                      name="departure_time"
                      value={scheduleForm.departure_time}
                      onChange={updateScheduleField}
                      required
                    />
                  </label>

                  <label>
                    Arrival Time
                    <input
                      type="time"
                      name="arrival_time"
                      value={scheduleForm.arrival_time}
                      onChange={updateScheduleField}
                      required
                    />
                  </label>

                  <label>
                    Travel Date
                    <input
                      type="date"
                      name="travel_date"
                      value={scheduleForm.travel_date}
                      onChange={updateScheduleField}
                      required
                    />
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="admin-primary-btn"
                  >
                    Add Schedule
                  </button>
                </div>
              </form>

              <div className="admin-table-wrapper">
                <h3>Existing Schedules ({schedules.length})</h3>

                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Route</th>
                      <th>Source</th>
                      <th>Destination</th>
                      <th>Bus Number</th>
                      <th>Departure</th>
                      <th>Arrival</th>
                      <th>Travel Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {schedules.map((schedule) => (
                      <tr key={schedule.id}>
                        <td>{schedule.id}</td>
                        <td>{schedule.route_name}</td>
                        <td>{schedule.source}</td>
                        <td>{schedule.destination}</td>
                        <td>{schedule.vehicle_number}</td>
                        <td>{schedule.departure_time}</td>
                        <td>{schedule.arrival_time}</td>
                        <td>{displayDate(schedule.travel_date)}</td>
                      </tr>
                    ))}

                    {schedules.length === 0 && (
                      <tr>
                        <td colSpan="8">No schedules found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "Passengers" && (
            <section>
              <div className="admin-section-heading">
                <div>
                  <h2>Passenger Management</h2>
                  <p>Registered passenger information.</p>
                </div>
              </div>

              <div className="admin-table-wrapper">
                <h3>Passengers ({passengers.length})</h3>

                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                    </tr>
                  </thead>

                  <tbody>
                    {passengers.map((person) => (
                      <tr key={person.id}>
                        <td>{person.id}</td>
                        <td>{person.name}</td>
                        <td>{person.email}</td>
                        <td>{person.phone || "—"}</td>
                        <td>{person.role}</td>
                      </tr>
                    ))}

                    {passengers.length === 0 && (
                      <tr>
                        <td colSpan="5">No passengers found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
