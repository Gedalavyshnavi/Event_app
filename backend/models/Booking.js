const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true }, // NOT unique ✅
  phoneNumber: { type: String, required: true }, // ✅ Changed from 'phone'
  address: { type: String, required: true },
  numberOfTickets: { type: Number, required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  userId: { type: String }, // optional
  status: { type: String, default: "pending" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Booking", bookingSchema);
