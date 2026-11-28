import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run admin:create -- user@example.com');
  process.exitCode = 1;
} else {
  try {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured in server/.env.');
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
    if (!user) throw new Error('No account found. Register this email in StudyBuddy first, then run this command.');
    console.log(`Admin role enabled for ${user.email}.`);
  } catch (error) {
    console.error(`Could not create admin: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
