import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { seedDatabase } from '../src/seed/seedDatabase.js';

dotenv.config();

async function seed() {
  try {
    await connectDatabase();
    await seedDatabase({ force: true });
    console.log('Database seeded successfully.');
    await disconnectDatabase();
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed database', err);
    await disconnectDatabase();
    process.exit(1);
  }
}

seed();
