// models/Event.js
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  category: {
    type: String,
    required: true, 
  },
  description: { type: String, required: true },
  location: { type: String, required: true },
  state: { type: String, required: true },
  image: { type: String }, // Optional field
  price: { type: Number, required: true },
  contactNumber: { type: String, required: true },
  email: { type: String, required: true },
  createdBy: { type: String, required: true },
  totalSeats: {
    type: Number,
    required: true,
    default: 100, // ✅ Ensures default seat count
  },
  bookedSeats: {
    type: Number,
    required: true,
    default: 0, // ✅ Ensures tracking booked seats
  },
});

module.exports = mongoose.model('Event', eventSchema);
