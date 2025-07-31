const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking");
const Event = require("../models/Event");

// ✅ POST: Book an event with logging
router.post("/", async (req, res) => {
  console.log("📥 Incoming new booking:", req.body); // 👈 Add this debug log

  try {
    const { eventId, userId, numberOfTickets, email } = req.body;

    if (!eventId || !userId || !numberOfTickets || !email) {
      return res.status(400).json({ error: "Missing required booking fields" });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ error: "Event not found" });

    if (event.bookedSeats + numberOfTickets > event.totalSeats) {
      return res.status(409).json({ error: "Not enough available seats" });
    }

    const booking = new Booking({
      eventId,
      userId,
      email,
      numberOfTickets,
      status: "booked",
    });

    await booking.save();

    await Event.findByIdAndUpdate(eventId, {
      $inc: { bookedSeats: numberOfTickets },
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error("❌ Booking error:", error.message);
    res.status(500).json({ error: "Server Error" });
  }
});

// ✅ GET: Get bookings by user
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const bookings = await Booking.find({ userId });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ DELETE: Cancel a booking by ID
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
      console.log(`🎯 Booked seats decremented for Event ID: ${deletedBooking.eventId} by ${deletedBooking.numberOfTickets}`);
    } else {
      console.warn(`⚠️ Booking ${bookingId} cancelled, but no eventId or numberOfTickets found.`);
    }

    res.status(200).json({ message: "Booking cancelled successfully", deletedBooking });
  } catch (err) {
    console.error("❌ Cancel Booking Error:", err);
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
    console.error("❌ Error updating booking status:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
