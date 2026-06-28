import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
import AlumniProfile from './src/models/AlumniProfile.js';

async function checkSchema() {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Update directly via script
    const profile = await AlumniProfile.findOneAndUpdate(
        { }, // first one
        { $set: { department: 'CSE', bio: 'Updated bio from script', yearsOfExperience: '5' } },
        { new: true }
    );
    console.log(profile);
    
    process.exit(0);
}

checkSchema();
