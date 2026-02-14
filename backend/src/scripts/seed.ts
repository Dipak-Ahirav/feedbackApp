import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from '../models/user.model';
import Post from '../models/post.model';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  throw new Error('Missing MONGO_URI');
}

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME ?? 'Admin';

const seed = async () => {
  await mongoose.connect(MONGO_URI);

  const existing = await User.findOne({ email: ADMIN_EMAIL }).exec();
  let admin = existing;

  if (!admin) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
    });
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
  }

  const postCount = await Post.countDocuments({ author: admin._id }).exec();
  if (postCount === 0) {
    await Post.create([
      {
        author: admin._id,
        title: 'Welcome to Community Feedback',
        content: 'Share ideas, report issues, and help improve the community.',
        tags: ['welcome', 'community'],
      },
      {
        author: admin._id,
        title: 'Feature Request: Dark Mode',
        content: 'Add a toggle for dark mode across the app UI.',
        tags: ['feature', 'ui'],
      },
      {
        author: admin._id,
        title: 'Bug Report: Mobile nav overlap',
        content: 'The mobile navigation overlaps content on smaller screens.',
        tags: ['bug', 'mobile'],
      },
    ]);
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete');
};

seed()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Seed failed', err);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });