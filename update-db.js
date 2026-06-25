require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected');
  const db = mongoose.connection.db;
  try {
    const filter = { title: 'Rotate Array' };
    
    // Correct description logic
    const updatedDescription = `Given an array of integers, you can rotate it to the right by a certain number of steps. For example, if you have the array [1, 2, 3, 4, 5], and you rotate it to the right by 2 steps, you get [4, 5, 1, 2, 3]. Write a function that implements this array rotation.`;
    
    const update = {
      $set: {
        problemStatement: updatedDescription,
        sampleInput: "2\n[1, 2, 3, 4, 5]",
        sampleOutput: "[4, 5, 1, 2, 3]",
        testCases: [
          {
            input: "2\n[1, 2, 3, 4, 5]",
            output: "[4, 5, 1, 2, 3]"
          },
          {
            input: "1\n[1, 2, 3, 4, 5]",
            output: "[5, 1, 2, 3, 4]"
          },
          {
            input: "3\n[1, 2, 3, 4, 5]",
            output: "[3, 4, 5, 1, 2]"
          },
          {
            input: "5\n[1, 2, 3, 4, 5]",
            output: "[1, 2, 3, 4, 5]"
          }
        ]
      }
    };
    
    const result = await db.collection('codingquestions').updateOne(filter, update);
    console.log('Update result:', result);
    
  } catch(e) {
    console.error(e);
  }
  process.exit(0);
}

run();
