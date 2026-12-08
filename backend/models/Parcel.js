const mongoose = require('mongoose');

// The array order defines the next status that an agent can select.
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const schema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true },
  // These IDs reference the customer and hub documents associated with this booking.
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
  charge: { type: Number, min: 0 },
  status: { type: String, enum: [...FLOW, 'cancelled'], default: 'booked' },
}, { timestamps: true, collection: 'Parcel' });

// This index helps MongoDB find one customer's parcels in newest-first order.
schema.index({ customerId: 1, createdAt: -1 });

module.exports = { Parcel: mongoose.model('Parcel', schema), FLOW };
