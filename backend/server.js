const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MongoDB Connection
const mongoURI = process.env.MONGO_URI;
mongoose
  .connect(mongoURI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// ✅ Models
const Event = require("./models/Event");
const Booking = require("./models/Booking");

// ✅ Create New Booking
app.post("/api/bookings", async (req, res) => {
  try {
    const { name, email, phone, address, tickets, eventId, userId } = req.body;

    if (!name || !email || !phone || !address || !tickets || !eventId) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const numTickets = parseInt(tickets);
    if (isNaN(numTickets) || numTickets <= 0) {
      return res.status(400).json({ message: "Tickets must be a valid positive number." });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    if (event.bookedSeats + numTickets > event.totalSeats) {
      return res.status(409).json({ message: `Only ${event.totalSeats - event.bookedSeats} seats left.` });
    }

    const newBooking = new Booking({
      name,
      email,
      phoneNumber: phone,
      address,
      numberOfTickets: numTickets,
      eventId,
      userId,
      status: "confirmed",
    });

    await newBooking.save();
    await Event.findByIdAndUpdate(eventId, { $inc: { bookedSeats: numTickets } });

    return res.status(201).json({ message: "Booking successful!", booking: newBooking });
  } catch (error) {
    console.error("❌ Booking error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ✅ Get Bookings by Email
app.get("/api/bookings/user/:email", async (req, res) => {
  try {
    const bookings = await Booking.find({ email: req.params.email }).populate("eventId");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching user bookings" });
  }
});

// ✅ Create Event
app.post("/api/events", async (req, res) => {
  try {
    const {
      title, date, time, category, description,
      location, state, image, price, contactNumber, email, createdBy
    } = req.body;

    if (
      !title?.trim() || !date?.trim() || !time?.trim() || !category?.trim() ||
      !description?.trim() || !location?.trim() || !state?.trim() ||
      !contactNumber?.trim() || !email?.trim() || isNaN(price)
    ) {
      return res.status(400).json({ error: "All event fields are required and valid." });
    }

    const newEvent = new Event({
      title,
      date: new Date(date),
      time,
      category,
      description,
      location,
      state,
      image,
      price,
      contactNumber,
      email,
      createdBy,
      totalSeats: 100,
      bookedSeats: 0,
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    console.error("❌ POST /api/events error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Filter Events by Category and Date (Improved)
app.get("/api/events", async (req, res) => {
  try {
    const { category, date } = req.query;

    const query = {};
    if (category) query.category = { $regex: new RegExp(category, "i") };

    // ✅ Proper date filtering (whole day match)
    if (date) {
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setDate(dayEnd.getDate() + 1);
      query.date = { $gte: dayStart, $lt: dayEnd };
    }

    const events = await Event.find(query);
    res.json(events);
  } catch (error) {
    console.error("❌ GET /api/events error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Delete Event
app.delete("/api/events/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEvent = await Event.findByIdAndDelete(id);
    if (!deletedEvent) return res.status(404).json({ message: "Event not found" });
    res.status(200).json({ message: "Event deleted successfully", deletedEvent });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("MERN Booking API is running!");
});

// ✅ Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running at http://localhost:${PORT}`);
});
