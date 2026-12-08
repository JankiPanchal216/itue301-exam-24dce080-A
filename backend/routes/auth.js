const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

function publicCustomer({ id, name, email, phone, role }) {
  // Return only the fields the frontend needs, keeping the hash private.
  return { id, name, email, phone, role };
}

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password.trim() ||
      Buffer.byteLength(password, 'utf8') > 72 ||
      (phone !== undefined && typeof phone !== 'string')) {
    return res.status(400).json({ success: false, message: 'Enter a name, email and password (up to 72 bytes)' });
  }

  // Save a bcrypt hash and let the schema assign the default customer role.
  const customer = await Customer.create({
    name, email, phone, password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ success: true, customer: publicCustomer(customer) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' ||
      Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ success: false, message: 'Enter an email and password' });
  }

  // Read the hidden hash for login so bcrypt can compare it with the password entered.
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!customer || !await bcrypt.compare(password, customer.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password' });
  }

  // Sign a one-hour token so protected routes can verify the caller's ID and role.
  const token = jwt.sign(
    { id: customer.id, role: customer.role },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' },
  );
  res.json({ success: true, customer: publicCustomer(customer), token });
});

module.exports = router;
