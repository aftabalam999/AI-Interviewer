/**
 * seedAdmin.js — create the super admin, or reset its password.
 *
 * Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then from backend/ run:
 *   npm run seed:admin
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User.model');

const MIN_LENGTH = 12;

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.');
  if (password.length < MIN_LENGTH) throw new Error(`ADMIN_PASSWORD must be at least ${MIN_LENGTH} characters.`);

  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.findOne({ email }) || new User({ email, name: process.env.ADMIN_NAME || 'Admin' });
  const isNew = admin.isNew;
  admin.role = 'super_admin';
  admin.password = password; // hashed by the pre-save hook
  admin.isActive = true;
  admin.isBanned = false;
  if (!isNew) admin.passwordChangedAt = new Date(); // signs out existing sessions
  await admin.save();

  console.log(`Super admin ${isNew ? 'created' : 'updated'}: ${email}`);
}

seedAdmin()
  .catch((err) => {
    console.error('Error seeding admin:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
