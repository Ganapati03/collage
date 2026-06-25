require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected');
  const db = mongoose.connection.db;
  try {
    await db.collection('mocktests').deleteMany({});
    console.log('Deleted all mocktests');
  } catch(e) {
    console.error(e);
  }
  process.exit(0);
}

run();
