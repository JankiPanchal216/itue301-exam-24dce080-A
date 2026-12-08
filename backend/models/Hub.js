const mongoose = require('mongoose');

// Keep the six-digit pincode as text and treat new hubs as operational by default.
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true },
}, { timestamps: true, collection: 'Hub' });

module.exports = mongoose.model('Hub', schema);
