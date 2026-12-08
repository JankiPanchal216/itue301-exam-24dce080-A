require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Junction', city: 'Vadodara', pincode: '390005', isOperational: true },
  { name: 'Surat South', city: 'Surat', pincode: '395002', isOperational: false },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    for (const hub of hubs) {
      await Hub.updateOne(
        { name: hub.name, city: hub.city },
        { $set: hub },
        { upsert: true, runValidators: true },
      );
    }
    console.log('Seeded three hubs, including one closed hub.');
  } catch (error) {
    console.error('Hub seed failed. Check MONGO_URI and database access.', error.name);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
