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
    let inserted = 0;
    for (const hub of hubs) {
      const now = new Date();
      // Seed missing hubs without resetting an existing hub's details or timestamps.
      const result = await Hub.updateOne(
        { name: hub.name, city: hub.city },
        { $setOnInsert: { ...hub, createdAt: now, updatedAt: now } },
        { upsert: true, runValidators: true, timestamps: false },
      );
      inserted += result.upsertedCount;
    }
    console.log(`Inserted ${inserted} missing seed hub(s).`);
  } catch (error) {
    console.error('Hub seed failed. Check MONGO_URI and database access.', error.name);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
