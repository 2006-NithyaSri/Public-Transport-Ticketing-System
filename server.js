
const nodemailer = require("nodemailer");
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in the backend .env file");
}

const mongoClient = new MongoClient(process.env.MONGODB_URI);
let db;

function collection(name) {
    return db.collection(name);
}

async function getNextId(name) {
    const records = await collection(name)
        .find({ id: { $type: "number" } })
        .sort({ id: -1 })
        .limit(1)
        .toArray();

    return records.length ? Number(records[0].id) + 1 : 1;
}

function storedDate(value) {
    if (!value) return null;

    const dateText = String(value).slice(0, 10);
    const date = new Date(`${dateText}T00:00:00.000Z`);

    return Number.isNaN(date.getTime()) ? null : date;
}

// ---------------- EMAIL CONFIRMATION ----------------

async function sendBookingConfirmation(
    passenger,
    selectedRoute,
    travelDate,
    passengerCount,
    totalFare,
    ticketCode
) {
    if (
        !process.env.MAIL_USER ||
        !process.env.MAIL_APP_PASSWORD ||
        !passenger.email
    ) {
        throw new Error(
            "Email settings or passenger email are missing"
        );
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_APP_PASSWORD
        }
    });

    await transporter.sendMail({
        from: `"Public Transport System" <${process.env.MAIL_USER}>`,
        to: passenger.email,
        subject: `Ticket Confirmation - ${ticketCode}`,
        text: `Hello ${passenger.name || "Passenger"},

Your ticket booking is confirmed successfully.

Ticket Code: ${ticketCode}
Route: ${selectedRoute.route_name}
From: ${selectedRoute.source}
To: ${selectedRoute.destination}
Travel Date: ${travelDate.toISOString().slice(0, 10)}
Number of Passengers: ${passengerCount}
Total Fare: Rs. ${totalFare}

Thank you for using Public Transport Ticketing System.`
    });
}

// ---------------- TEST THE BACKEND ----------------

app.get("/", (req, res) => {
    res.send("Public Transport Backend is Running with MongoDB");
});

// ---------------- ROUTES ----------------

app.get("/api/routes", async (req, res) => {
    try {
        const routes = await collection("routes")
            .find({})
            .sort({ id: 1 })
            .toArray();

        res.json(routes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/routes", async (req, res) => {
    try {
        const { route_name, source, destination, distance, fare } = req.body;

        const distanceValue = Number(distance);
        const fareValue = Number(fare);

        if (
            !route_name || !source || !destination ||
            distance === "" || distance === undefined ||
            fare === "" || fare === undefined ||
            !Number.isFinite(distanceValue) || distanceValue <= 0 ||
            !Number.isFinite(fareValue) || fareValue < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid route details"
            });
        }

        const id = await getNextId("routes");

        await collection("routes").insertOne({
            id,
            route_name: String(route_name).trim(),
            source: String(source).trim(),
            destination: String(destination).trim(),
            distance: distanceValue,
            fare: fareValue
        });

        res.status(201).json({
            message: "Route added successfully",
            routeId: id
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put("/api/routes/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { route_name, source, destination, distance, fare } = req.body;

        const distanceValue = Number(distance);
        const fareValue = Number(fare);

        if (
            !Number.isInteger(id) ||
            !route_name || !source || !destination ||
            distance === "" || distance === undefined ||
            fare === "" || fare === undefined ||
            !Number.isFinite(distanceValue) || distanceValue <= 0 ||
            !Number.isFinite(fareValue) || fareValue < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid route details"
            });
        }

        const result = await collection("routes").updateOne(
            { id },
            {
                $set: {
                    route_name: String(route_name).trim(),
                    source: String(source).trim(),
                    destination: String(destination).trim(),
                    distance: distanceValue,
                    fare: fareValue
                }
            }
        );

        if (!result.matchedCount) {
            return res.status(404).json({ message: "Route not found" });
        }

        res.json({ message: "Route updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- VEHICLES / BUSES ----------------

app.get("/api/vehicles", async (req, res) => {
    try {
        const vehicles = await collection("vehicles")
            .find({})
            .sort({ id: 1 })
            .toArray();

        res.json(vehicles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/vehicles", async (req, res) => {
    try {
        const { vehicle_number, vehicle_type, capacity, status } = req.body;
        const capacityValue = Number(capacity);

        if (
            !vehicle_number ||
            capacity === "" || capacity === undefined ||
            !Number.isInteger(capacityValue) || capacityValue <= 0
        ) {
            return res.status(400).json({
                message: "Enter a valid bus number and capacity"
            });
        }

        const number = String(vehicle_number).trim();

        const existing = await collection("vehicles").findOne({
            vehicle_number: number
        });

        if (existing) {
            return res.status(409).json({
                message: "This bus number already exists"
            });
        }

        const id = await getNextId("vehicles");

        await collection("vehicles").insertOne({
            id,
            vehicle_number: number,
            vehicle_type: vehicle_type || null,
            capacity: capacityValue,
            status: status || "Available"
        });

        res.status(201).json({
            message: "Bus added successfully",
            vehicleId: id
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put("/api/vehicles/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { vehicle_number, vehicle_type, capacity, status } = req.body;
        const capacityValue = Number(capacity);

        if (
            !Number.isInteger(id) ||
            !vehicle_number ||
            capacity === "" || capacity === undefined ||
            !Number.isInteger(capacityValue) || capacityValue <= 0 ||
            !status
        ) {
            return res.status(400).json({
                message: "Enter valid bus details"
            });
        }

        const number = String(vehicle_number).trim();

        const duplicate = await collection("vehicles").findOne({
            vehicle_number: number,
            id: { $ne: id }
        });

        if (duplicate) {
            return res.status(409).json({
                message: "This bus number already exists"
            });
        }

        const result = await collection("vehicles").updateOne(
            { id },
            {
                $set: {
                    vehicle_number: number,
                    vehicle_type: vehicle_type || null,
                    capacity: capacityValue,
                    status
                }
            }
        );

        if (!result.matchedCount) {
            return res.status(404).json({ message: "Bus not found" });
        }

        res.json({ message: "Bus updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- REGISTRATION ----------------

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const emailValue = String(email).trim().toLowerCase();

        const existing = await collection("users").findOne({
            email: emailValue
        });

        if (existing) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const id = await getNextId("users");

        await collection("users").insertOne({
            id,
            name: String(name).trim(),
            email: emailValue,
            phone: phone || null,
            password,
            role: "passenger"
        });

        res.status(201).json({
            message: "Registration successful",
            userId: id
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- LOGIN ----------------

app.post("/api/login", async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (
            !email || !password ||
            !["admin", "passenger"].includes(role)
        ) {
            return res.status(400).json({
                message: "Please provide valid login details and role"
            });
        }

        const user = await collection("users").findOne({
            email: String(email).trim().toLowerCase(),
            password,
            role
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email, password or selected role"
            });
        }

        res.json({
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Database error" });
    }
});

// ---------------- PASSENGER MANAGEMENT ----------------

app.get("/api/admin/passengers", async (req, res) => {
    try {
        const passengers = await collection("users")
            .find(
                { role: "passenger" },
                {
                    projection: {
                        _id: 0,
                        id: 1,
                        name: 1,
                        email: 1,
                        phone: 1,
                        role: 1
                    }
                }
            )
            .sort({ id: 1 })
            .toArray();

        res.json(passengers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- SCHEDULES ----------------

app.get("/api/schedules", async (req, res) => {
    try {
        const scheduleRecords = await collection("schedules")
            .find({})
            .sort({ id: 1 })
            .toArray();

        const schedules = await Promise.all(
            scheduleRecords.map(async (schedule) => {
                const route = await collection("routes").findOne({
                    id: Number(schedule.route_id)
                });

                const vehicle = await collection("vehicles").findOne({
                    id: Number(schedule.vehicle_id)
                });

                return {
                    id: schedule.id,
                    route_name: route?.route_name || "Unknown route",
                    source: route?.source || "",
                    destination: route?.destination || "",
                    vehicle_number: vehicle?.vehicle_number || "Not assigned",
                    departure_time: schedule.departure_time,
                    arrival_time: schedule.arrival_time,
                    travel_date: schedule.travel_date || null
                };
            })
        );

        res.json(schedules);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/api/schedules", async (req, res) => {
    try {
        const {
            route_id,
            vehicle_id,
            departure_time,
            arrival_time,
            travel_date
        } = req.body;

        const routeId = Number(route_id);
        const vehicleId = Number(vehicle_id);
        const date = storedDate(travel_date);

        if (
            !Number.isInteger(routeId) || routeId <= 0 ||
            !Number.isInteger(vehicleId) || vehicleId <= 0 ||
            !departure_time || !arrival_time || !date
        ) {
            return res.status(400).json({
                message: "Please enter all valid schedule details"
            });
        }

        const route = await collection("routes").findOne({
            id: routeId
        });

        if (!route) {
            return res.status(400).json({
                message: "Selected route was not found"
            });
        }

        const vehicle = await collection("vehicles").findOne({
            id: vehicleId
        });

        if (!vehicle) {
            return res.status(400).json({
                message: "Selected bus was not found"
            });
        }

        if (vehicle.status !== "Available") {
            return res.status(400).json({
                message: "Selected bus is not available"
            });
        }

        const id = await getNextId("schedules");

        await collection("schedules").insertOne({
            id,
            route_id: routeId,
            vehicle_id: vehicleId,
            departure_time,
            arrival_time,
            travel_date: date
        });

        res.status(201).json({
            message: "Schedule added successfully",
            scheduleId: id
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- BOOKINGS AND EMAIL ----------------

app.post("/api/bookings", async (req, res) => {
    try {
        const { route, date, passengers } = req.body;
        const passengerCount = Number(passengers);
        const userId = Number(req.body.userId);

        if (
            !route ||
            !date ||
            !Number.isInteger(passengerCount) ||
            passengerCount <= 0
        ) {
            return res.status(400).json({
                message: "Please provide a valid route, date and passenger count"
            });
        }

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                message: "Please login as a passenger before booking"
            });
        }

        const passenger = await collection("users").findOne({
            id: userId,
            role: "passenger"
        });

        if (!passenger || !passenger.email) {
            return res.status(404).json({
                message: "Registered passenger email was not found"
            });
        }

        let selectedRoute = await collection("routes").findOne({
            id: Number(route)
        });

        if (!selectedRoute) {
            selectedRoute = await collection("routes").findOne({
                route_name: String(route)
            });
        }

        if (!selectedRoute) {
            return res.status(404).json({
                message: "Selected route was not found"
            });
        }

        const travelDate = storedDate(date);

        if (!travelDate) {
            return res.status(400).json({
                message: "Please provide a valid travel date"
            });
        }

        const totalFare = Number(selectedRoute.fare) * passengerCount;
        const bookingId = await getNextId("bookings");

        await collection("bookings").insertOne({
            id: bookingId,
            user_id: userId,
            route_id: selectedRoute.id,
            travel_date: travelDate,
            passengers: passengerCount,
            total_fare: totalFare
        });

        const ticketId = await getNextId("tickets");
        const ticketCode = `PT-${bookingId}`;

        await collection("tickets").insertOne({
            id: ticketId,
            booking_id: bookingId,
            ticket_code: ticketCode,
            validation_status: "Not Validated"
        });

        let emailSent = false;

        try {
            await sendBookingConfirmation(
                passenger,
                selectedRoute,
                travelDate,
                passengerCount,
                totalFare,
                ticketCode
            );

            emailSent = true;
            console.log(
                `Booking confirmation email sent to ${passenger.email}`
            );
        } catch (emailError) {
            console.error(
                "Ticket email failed:",
                emailError.message
            );
        }

        res.status(201).json({
            message: "Booking confirmed successfully",
            bookingId,
            ticketCode,
            totalFare,
            emailSent
        });
    } catch (err) {
        console.error("Booking failed:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// ---------------- TICKET ----------------

app.get("/api/ticket", async (req, res) => {
    try {
        const tickets = await collection("tickets")
            .find({})
            .sort({ id: -1 })
            .limit(1)
            .toArray();

        if (!tickets.length) {
            return res.status(404).json({
                message: "No ticket found"
            });
        }

        const ticket = tickets[0];

        const booking = await collection("bookings").findOne({
            id: Number(ticket.booking_id)
        });

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found for this ticket"
            });
        }

        const route = await collection("routes").findOne({
            id: Number(booking.route_id)
        });

        res.json({
            id: ticket.id,
            ticket_code: ticket.ticket_code,
            validation_status: ticket.validation_status,
            booking_id: booking.id,
            route_name: route?.route_name || "",
            source: route?.source || "",
            destination: route?.destination || "",
            travel_date: booking.travel_date,
            passengers: booking.passengers,
            total_fare: booking.total_fare
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- NOTIFICATIONS ----------------

app.get("/api/notifications", async (req, res) => {
    try {
        const notifications = await collection("notifications")
            .find({})
            .sort({ created_at: -1 })
            .toArray();

        res.json(notifications);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- ADMIN DASHBOARD / REPORTS ----------------

app.get("/api/admin/dashboard", async (req, res) => {
    try {
        const [
            totalRoutes,
            totalBookings,
            totalVehicles,
            revenueResult
        ] = await Promise.all([
            collection("routes").countDocuments(),
            collection("bookings").countDocuments(),
            collection("vehicles").countDocuments(),
            collection("bookings")
                .aggregate([
                    {
                        $group: {
                            _id: null,
                            totalRevenue: {
                                $sum: { $ifNull: ["$total_fare", 0] }
                            }
                        }
                    }
                ])
                .toArray()
        ]);

        res.json({
            totalRoutes,
            totalBookings,
            totalVehicles,
            totalRevenue: revenueResult.length
                ? revenueResult[0].totalRevenue
                : 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------- START SERVER ----------------

async function startServer() {
    await mongoClient.connect();
    db = mongoClient.db("transport_db");

    await db.command({ ping: 1 });
    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
        console.log(
            `Public Transport Backend running on http://localhost:${PORT}`
        );
    });
}

startServer().catch((err) => {
    console.error("Failed to start MongoDB backend:", err.message);
    process.exitCode = 1;
});
