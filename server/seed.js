import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import Budget from './models/Budget.js';
import SavingsGoal from './models/SavingsGoal.js';
import { seedSampleDataForUser } from './utils/sampleData.js';

async function runSeed() {
  await connectDB();

  const demoEmail = 'demo@fintrack.app';
  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    user = await User.create({
      name: 'Aarav Mehta',
      email: demoEmail,
      password: 'DemoUser@123',
      currency: 'INR',
      occupation: 'Senior Product Engineer',
    });
    console.log(`Created demo user: ${demoEmail}`);
  } else {
    console.log(`Refreshing demo data for: ${demoEmail}`);
    await Promise.all([
      Transaction.deleteMany({ user: user._id }),
      Budget.deleteMany({ user: user._id }),
      SavingsGoal.deleteMany({ user: user._id }),
    ]);
  }

  await seedSampleDataForUser(user._id);
  console.log('Sample transactions, budgets, and savings goals seeded successfully.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
