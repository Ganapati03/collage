import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function resetOfficer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const hashedPassword = await bcrypt.hash('password123', 10);
    await mongoose.connection.collection('users').updateOne(
      { role: 'officer' },
      { $set: { password: hashedPassword } }
    );
    console.log('Officer password reset to password123');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

resetOfficer();
