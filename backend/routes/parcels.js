const express = require('express');
const { randomUUID } = require('node:crypto');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const { Parcel, FLOW } = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const booking = req.booking;
  const hub = await Hub.findById(booking.originHubId);
  if (!hub?.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub is unavailable' });
  }

  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) return res.status(401).json({ success: false, message: 'Account no longer exists' });

  // Recompute the charge on the server from the validated weight and service type.
  const multiplier = booking.serviceType === 'express' ? 1.5 : 1;
  const parcel = await Parcel.create({
    ...booking,
    customerId: req.user.id,
    // A random UUID gives each customer-facing tracking ID a unique value.
    trackingId: `SP-${randomUUID()}`,
    charge: Math.round((50 + 20 * booking.weightKg) * multiplier),
  });

  // Notify the listener only after MongoDB has saved the parcel.
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer.email,
  });
  res.status(201).json({ success: true, parcel });
});

router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  // Find this customer's newest parcels and include each origin hub's name and city.
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  res.json({ success: true, parcels });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findById(req.params.id).select('customerId status');
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  // Compare the saved owner ID with the account ID from the verified token.
  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You do not own this parcel' });
  }

  // Require the same owner and a booked status when the update is applied.
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, customerId: req.user.id, status: 'booked' },
    { status: 'cancelled' },
    { new: true, runValidators: true },
  ).populate('originHubId', 'name city');
  if (!updated) {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }
  res.json({ success: true, parcel: updated });
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const parcel = await Parcel.findById(req.params.id).select('status');
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

  // The next slot in FLOW is the only valid step from the current status.
  const current = FLOW.indexOf(parcel.status);
  const next = FLOW[current + 1];
  if (current < 0 || !next || req.body?.status !== next) {
    return res.status(400).json({ success: false, message: 'Choose the next status in the delivery flow' });
  }

  // Match the old status so another request cannot overwrite a change already saved.
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, status: parcel.status },
    { status: next },
    { new: true, runValidators: true },
  );
  if (!updated) {
    return res.status(400).json({ success: false, message: 'Parcel status changed. Try again.' });
  }
  res.json({ success: true, parcel: updated });
});

module.exports = router;
