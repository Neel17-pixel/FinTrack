import { seedSampleDataForUser } from '../utils/sampleData.js';

export async function loadSampleData(req, res) {
  await seedSampleDataForUser(req.user._id);
  res.status(201).json({ message: 'Sample financial data added successfully.' });
}
