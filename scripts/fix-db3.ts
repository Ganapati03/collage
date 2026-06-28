import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

process.env.MONGODB_URI = 'mongodb://localhost:27017/placement_app';

import CodingQuestion from '../src/models/CodingQuestion';

async function fixDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    const problem = await CodingQuestion.findOne({ title: 'Two Sum' });
    if (!problem) {
        console.log("Problem not found!");
        process.exit(1);
    }
    
    // Fix Test Cases with mathematically correct values
    problem.hiddenTestCases = [
        { input: "[-2, 1, -3, 4, 5]\n3", output: "[0, 4]" }, // -2 + 5 = 3 (indices 0 and 4)
        { input: "[10, 20, 30, 40, 50]\n90", output: "[3, 4]" }
    ];
    
    // Save to DB
    await CodingQuestion.updateOne({ _id: problem._id }, {
        $set: {
            hiddenTestCases: problem.hiddenTestCases,
        }
    });

    console.log("✅ Fixed Two Sum hidden testcases!");
    process.exit(0);
}

fixDB();
