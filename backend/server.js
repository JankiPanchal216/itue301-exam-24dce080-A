require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const Customer = require('./models/Customer');
const { Parcel } = require('./models/Parcel');
require('./listeners/notificationListener');

async function start() {
  const { MONGO_URI, JWT_SECRET, PORT = 3000 } = process.env;
  if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');
  // Connect to MongoDB before accepting HTTP requests.
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  // Wait for the email and tracking-ID indexes before accepting writes.
  await Promise.all([Customer.init(), Parcel.init()]);
  app.listen(PORT, () => console.log(`SwiftParcel API listening on port ${PORT}`));
}

start().catch(async error => {
  console.error('API startup failed. Check configuration, MongoDB access, and indexes.', error.name);
  await mongoose.disconnect();
  process.exitCode = 1;
});
