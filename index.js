require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
app.use(express.json());
app.use(morgan('dev'));
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

app.use('/api/bookings', bookingRoutes);

app.get('/', (req, res) => res.send('Synergia Booking API is live 🚀'));
app.listen(process.env.PORT || 3000, () => console.log(`🚀 Server running on port ${process.env.PORT}`));


// Booking Schema
// Booking Schema
const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  event: { type: String, required: true },
  ticketType: { type: String, default: 'General' },
  createdAt: { type: Date, default: Date.now },
});

// ✅ Prevent OverwriteModelError
const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);


// Routes
app.get('/', (req, res) => {
  res.send('Synergia Event Booking API with MongoDB');
});

// Get all bookings
app.get('/api/bookings', async (req, res) => {
  const bookings = await Booking.find();
  res.status(200).json({ ok: true, count: bookings.length, data: bookings });
});

// Create a new bookingg
app.post('/api/bookings', async (req, res) => {
  try {
    const { name, email, event, ticketType } = req.body;
    if (!name || !email || !event)
      return res.status(400).json({ ok: false, message: 'Missing required fields' });

    const newBooking = await Booking.create({ name, email, event, ticketType });
    res.status(201).json({ ok: true, data: newBooking });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// Get booking by ID
app.get('/api/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, data: booking });
  } catch {
    res.status(400).json({ ok: false, message: 'Invalid ID format' });
  }
});

// Update booking
app.put('/api/bookings/:id', async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, data: updated });
  } catch {
    res.status(400).json({ ok: false, message: 'Invalid ID format' });
  }
});

// Delete booking
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, message: 'Booking not found' });
    res.json({ ok: true, message: 'Booking deleted successfully' });
  } catch {
    res.status(400).json({ ok: false, message: 'Invalid ID format' });
  }
});

// Search by email
app.get('/api/bookings/search', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ ok: false, message: 'Email query missing' });
  const booking = await Booking.findOne({ email });
  if (!booking) return res.status(404).json({ ok: false, message: 'No booking found for this email' });
  res.json({ ok: true, data: booking });
});

// Filter by event
app.get('/api/bookings/filter', async (req, res) => {
  const { event } = req.query;
  if (!event) return res.status(400).json({ ok: false, message: 'Event query missing' });
  const bookings = await Booking.find({ event });
  res.json({ ok: true, count: bookings.length, data: bookings });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
