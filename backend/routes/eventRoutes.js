const express = require("express");
const router = express.Router();
const { getEvents, createEvent } = require("../controllers/eventController");

router.get("/", getEvents);
router.post("/", createEvent); // Optional: protect with organizer role

module.exports = router;
