import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables (from .env)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// Assume these models are imported, using require here for simplicity in a script
import User from '../src/models/User.js'; // Might need to compile or run via ts-node, let's just make it a JS script that imports the schemas

async function seed() {
  try {
    const MONGO_URI = process.env.MONGODB_URI;
    if (!MONGO_URI) {
        console.error('MONGODB_URI is not defined');
        process.exit(1);
    }
    
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Drop old data if needed or just append
    // Here we will just create 1 student, 1 alumni, and profiles for them
    
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Student
    let student = await mongoose.connection.collection('users').findOne({ email: 'student_mentorship@example.com' });
    if (!student) {
        const res = await mongoose.connection.collection('users').insertOne({
            name: 'Vikram Singh (Test)',
            email: 'student_mentorship@example.com',
            password: hashedPassword,
            role: 'student',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        student = { _id: res.insertedId };
        console.log('Created Student User');
    }

    // 2. Create Student Profile
    let studentProfile = await mongoose.connection.collection('studentprofiles').findOne({ user: student._id });
    if (!studentProfile) {
        await mongoose.connection.collection('studentprofiles').insertOne({
            user: student._id,
            department: 'Computer Science',
            year: '3rd Year',
            image: 'https://i.pravatar.cc/150?img=12',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        console.log('Created Student Profile');
    }

    // 3. Create Alumni
    let alumni = await mongoose.connection.collection('users').findOne({ email: 'alumni_mentorship@example.com' });
    if (!alumni) {
        const res = await mongoose.connection.collection('users').insertOne({
            name: 'Sarah Jenkins (Test)',
            email: 'alumni_mentorship@example.com',
            password: hashedPassword,
            role: 'alumni',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        alumni = { _id: res.insertedId };
        console.log('Created Alumni User');
    }

    // 4. Create Alumni Profile
    let alumniProfile = await mongoose.connection.collection('alumniprofiles').findOne({ user: alumni._id });
    if (!alumniProfile) {
        await mongoose.connection.collection('alumniprofiles').insertOne({
            user: alumni._id,
            company: 'Google',
            role: 'Software Engineer III',
            graduationYear: '2021',
            skills: ['React', 'System Design', 'Frontend'],
            available: true,
            rating: 4.9,
            reviews: 124,
            image: 'https://i.pravatar.cc/150?img=1',
            createdAt: new Date(),
            updatedAt: new Date()
        });
        console.log('Created Alumni Profile');
    }
    
    // 5. Create a Community Post
    await mongoose.connection.collection('communityposts').insertOne({
        channel: 'interview-prep',
        author: alumni._id,
        title: 'My Google L4 Interview Experience (Dynamic!)',
        content: 'This post is coming from the database. Awesome!',
        upvotes: [],
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date()
    });
    console.log('Created Community Post');

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
