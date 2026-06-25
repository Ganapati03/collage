require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected');
  const db = mongoose.connection.db;
  try {
    const questions = await db.collection('codingquestions').find({}).toArray();
    for (const q of questions) {
      console.log(q.title);
      if (q.title === 'Rotate Array') {
        console.log(JSON.stringify(q.testCases, null, 2));
      }
    }
  } catch(e) {
    console.error(e);
  }
  process.exit(0);
}

run();
