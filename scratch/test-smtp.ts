import { config } from 'dotenv';
config({ path: '.env' });

import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

const MONGODB_URI = process.env.MONGODB_URI;

async function testEmail() {
  console.log("Connecting to DB...");
  await mongoose.connect(MONGODB_URI as string);
  console.log("Connected.");

  const db = mongoose.connection.db;
  const configDoc = await db.collection('systemconfigs').findOne({});
  
  if (!configDoc) {
    console.log("No config found in DB.");
    process.exit(1);
  }

  const user = configDoc.smtpEmail;
  const pass = configDoc.smtpPassword;

  console.log(`Testing SMTP with user: ${user}`);
  
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });

  try {
    await transporter.verify();
    console.log("SMTP Verification SUCCESS.");
  } catch (err) {
    console.error("SMTP Verification FAILED:");
    console.error(err);
  }

  process.exit(0);
}

testEmail();
