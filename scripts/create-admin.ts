import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { AdminUser } from '../src/models/AdminUser';

dotenv.config({ path: '.env.local' });
dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();

  if (!uri) {
    console.error('Error: MONGODB_URI is required.');
    process.exit(1);
  }
  if (!email || !password || password.length < 8) {
    console.error(
      'Error: ADMIN_EMAIL and ADMIN_PASSWORD (min 8 characters) must be set in environment.'
    );
    process.exit(1);
  }

  await mongoose.connect(uri);
  const passwordHash = await bcrypt.hash(password, 12);

  await AdminUser.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        name: 'Shop Administrator',
        passwordHash,
        role: 'admin',
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  console.log(`Admin user ready: ${email}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Failed to create admin user:', err);
  process.exit(1);
});
