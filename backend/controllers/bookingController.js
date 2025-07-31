// controllers/bookingController.js
const Booking = require('../models/Booking');
const Event = require('../models/Event');

const bookEvent = async (req, res) => {
  try {
    const { name, email, phone, address, tickets, eventId, userId } = req.body;

    // --- Input Validation ---
    if (!name || !email || !phone || !address || !tickets || !eventId) {
      return res.status(400).json({ message: "All required fields (name, email, phone, address, tickets, eventId) must be provided for booking." });
    }

    // Validate tickets is a positive number
    const numTickets = parseInt(tickets);
    if (isNaN(numTickets) || numTickets <= 0) {
      return res.status(400).json({ message: "Number of tickets must be a positive number." });
    }

    // --- Event Existence and Seat Availability Check ---
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found with the provided ID." });
    }

    if (event.bookedSeats + numTickets > event.totalSeats) {
      return res.status(400).json({ message: `Not enough seats available. Only ${event.totalSeats - event.bookedSeats} seats remaining.` });
    }

    // --- Create New Booking ---
    const newBooking = new Booking({
      name,
      email,
      phoneNumber: phone, // Map frontend 'phone' to backend 'phoneNumber'
      address,
      numberOfTickets: numTickets, // Use validated number of tickets
      eventId, // This must be a valid MongoDB ObjectId
      userId, // If you have user authentication, get userId from req.user or similar
      status: 'pending',
    });

    await newBooking.save(); // Attempt to save the new booking

    // --- Update Event Booked Seats ---
    await Event.findByIdAndUpdate(
      eventId,
      { $inc: { bookedSeats: numTickets } }, // Increment by the number of tickets booked
      { new: true, runValidators: true } // Return the updated document and run schema validators
    );

    res.status(201).json({ message: "Booking successful!", booking: newBooking });
  } catch (error) {
    // --- Detailed Error Logging ---
    console.error("❌ Backend Error during bookEvent:", error); // Log the full error object

    // Handle specific Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.keys(error.errors).map(key => error.errors[key].message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    // Handle duplicate key error (e.g., if email unique constraint is violated)
    if (error.code === 11000) {
      return res.status(409).json({ message: "A booking with this email already exists." });
    }
    // Generic server error
    res.status(500).json({ message: "Failed to book event due to a server error.", error: error.message });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await Booking.find({ userId }).populate('eventId');
    res.status(200).json(bookings);
  } catch (error) {
    console.error("❌ Backend Error fetching user bookings:", error);
    res.status(500).json({ message: "Failed to fetch user bookings", error: error.message });
  }
};

module.exports = {
  bookEvent,
  getUserBookings,
};
