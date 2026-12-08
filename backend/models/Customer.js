const mongoose = require('mongoose');

// The unique email identifies the account, and ordinary queries hide the password hash.
// Timestamps record when each account is created and last updated.
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, { timestamps: true, collection: 'Customer' });

module.exports = mongoose.model('Customer', schema);
