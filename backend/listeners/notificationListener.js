const { setTimeout: delay } = require('node:timers/promises');
const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    if (!email) throw new Error('Customer email missing');
    console.log(`[${new Date().toISOString()}] [NOTIFY] start ${trackingId} → ${destinationCity}`);
    // Waiting here yields control so the booking route can send its 201 response.
    await delay(2000);
    console.log(`[${new Date().toISOString()}] [NOTIFY] done ${trackingId}`);
  } catch {
    console.error(`[${new Date().toISOString()}] [NOTIFY] failed ${trackingId}`);
  }
});
