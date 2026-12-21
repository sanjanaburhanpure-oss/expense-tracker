import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const { PORT = 5000, MONGO_URI } = process.env;

if (!process.env.JWT_SECRET) {
  console.error('Add JWT_SECRET to server/.env');
  process.exit(1);
}

try {
  await mongoose.connect(MONGO_URI);
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
} catch (err) {
  console.error('Database connection failed:', err.message);
  process.exit(1);
}
