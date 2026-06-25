const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
});

// Avoid OverwriteModelError
const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seedOfficer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    const email = "admin@placement.com";
    const password = "adminpassword";

    const existingOfficer = await User.findOne({ email });
    if (existingOfficer) {
      console.log(`Officer with email ${email} already exists!`);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const officer = await User.create({
      name: "Placement Officer",
      email: email,
      password: hashedPassword,
      role: "officer"
    });

    console.log("SUCCESS! Created Officer:");
    console.log(`Email: ${officer.email}`);
    console.log(`Password: ${password}`);
    
    process.exit(0);
  } catch (error) {
    console.error("Error seeding officer:", error);
    process.exit(1);
  }
}

seedOfficer();
