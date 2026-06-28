import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

import CodingQuestion from '../src/models/CodingQuestion';

async function fixDB() {
    await mongoose.connect('mongodb://localhost:27017/placement_app');
    const problem = await CodingQuestion.findOne({ title: 'Two Sum' });
    if (!problem) {
        console.log("Problem not found!");
        process.exit(1);
    }
    
    console.log("Found Problem:", problem.title);
    
    // Fix Metadata
    problem.metadata = {
        functionName: "twoSum",
        parameters: [
            { name: "nums", type: "int[]" },
            { name: "target", type: "int" }
        ],
        returnType: "int[]"
    };

    // Fix Test Cases with exact correct values
    problem.testCases = [
        { input: "[2, 7, 11, 15]\n9", output: "[0, 1]" },
        { input: "[3, 2, 4]\n6", output: "[1, 2]" },
        { input: "[3, 3]\n6", output: "[0, 1]" }
    ];

    problem.hiddenTestCases = [
        { input: "[-2, 1, -3, 4, 5]\n1", output: "[2, 3]" },
        { input: "[10, 20, 30, 40, 50]\n90", output: "[3, 4]" }
    ];
    
    // Save to DB
    await CodingQuestion.updateOne({ _id: problem._id }, {
        $set: {
            metadata: problem.metadata,
            testCases: problem.testCases,
            hiddenTestCases: problem.hiddenTestCases
        }
    });

    console.log("✅ Fixed Two Sum metadata and test cases!");
    process.exit(0);
}

fixDB();
