// routes/bookings.js
const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking");
const Event = require("../models/Event");

const { bookEvent, getUserBookings } = require("../controllers/bookingController");

// --- API Routes for Bookings ---

// This route is responsible for handling the POST request from your frontend.
router.post("/", bookEvent); // This calls the bookEvent function from the controller

//  GET: Get bookings by user
router.get("/:userId", getUserBookings);

// DELETE: Cancel a booking by ID
router.delete("/:id", async (req, res) => {
  const bookingId = req.params.id;

  try {
    const deletedBooking = await Booking.findByIdAndDelete(bookingId);

    if (!deletedBooking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (deletedBooking.eventId && deletedBooking.numberOfTickets) {
      await Event.findByIdAndUpdate(
        deletedBooking.eventId,
        { $inc: { bookedSeats: -deletedBooking.numberOfTickets } },
        { new: true }
      );
      console.log(`Booked seats decremented for Event ID: ${deletedBooking.eventId} by ${deletedBooking.numberOfTickets}`);
    } else {
      console.warn(`Booking ${bookingId} cancelled, but no eventId or numberOfTickets found to update event seats.`);
    }

    res.status(200).json({ message: "Booking cancelled successfully", deletedBooking });
  } catch (err) {
    console.error("Cancel Booking Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// ✅ PATCH: Update Booking Status to 'cancelled'
router.patch("/:id/cancel", async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await Booking.findByIdAndUpdate(
      id,
      { $set: { status: "cancelled" } },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json({ message: "Booking status updated to cancelled successfully", booking });
  } catch (error) {
    console.error("Error updating booking status to cancelled:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

module.exports = router; // Make sure you export the router here
