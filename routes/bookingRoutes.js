const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// ✅ Create booking
router.post('/', async (req, res) => {
  try {
    const { name, email, event, ticketType } = req.body;
    if (!name || !email || !event)
      return res.status(400).json({ ok: false, message: 'Missing required fields' });

    const booking = await Booking.create({ name, email, event, ticketType });
    res.status(201).json({ ok: true, data: booking });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// ✅ Get all bookings
router.get('/', async (req, res) => {
  const bookings = await Booking.find();
  res.json({ ok: true, count: bookings.length, data: bookings });
});

// ✅ Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, data: booking });
  } catch (err) {
    res.status(400).json({ ok: false, message: 'Invalid ID' });
  }
});

// ✅ Update booking
router.put('/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!booking)
      return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, data: booking });
  } catch (err) {
    res.status(400).json({ ok: false, message: 'Invalid ID' });
  }
});

// ✅ Delete booking
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, message: 'Booking deleted successfully' });
  } catch (err) {
    res.status(400).json({ ok: false, message: 'Invalid ID' });
  }
});

// ✅ Search by email
router.get('/search', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ ok: false, message: 'Email required' });

  const bookings = await Booking.find({ email });
  res.json({ ok: true, count: bookings.length, data: bookings });
});

// ✅ Filter by event
router.get('/filter', async (req, res) => {
  const { event } = req.query;
  if (!event) return res.status(400).json({ ok: false, message: 'Event required' });

  const bookings = await Booking.find({ event });
  res.json({ ok: true, count: bookings.length, data: bookings });
});

module.exports = router;
