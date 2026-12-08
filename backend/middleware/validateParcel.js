const mongoose = require('mongoose');

module.exports = function validateParcel(req, res, next) {
  // Check the booking fields before the route calls MongoDB.
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body || {};
  const details = [];

  if (!mongoose.isObjectIdOrHexString(originHubId)) details.push('Select a valid origin hub');
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    details.push('Destination city is required');
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30) {
    details.push('Weight must be a number between 0.1 and 30 kg');
  }
  if (!['standard', 'express'].includes(serviceType)) details.push('Choose standard or express');

  if (details.length) {
    return res.status(400).json({ success: false, message: 'Invalid parcel details', details });
  }

  // Only pass the fields that a customer is allowed to set.
  req.booking = { originHubId, destinationCity: destinationCity.trim(), weightKg, serviceType };
  next();
};
