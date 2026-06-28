import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function checkDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const AlumniProfile = mongoose.connection.collection('alumniprofiles');
    const profiles = await AlumniProfile.find({}).toArray();
    console.log('Alumni Profiles:', profiles);
    
    const User = mongoose.connection.collection('users');
    for (const p of profiles) {
        const u = await User.findOne({ _id: p.user });
        console.log(`Profile ${p._id} User:`, u ? u.name : 'NULL');
    }
    
    process.exit(0);
}

checkDB();
