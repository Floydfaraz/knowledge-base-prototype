import mongoose from 'mongoose';
import Article from '../src/models/Article.js';
import { SEED } from '../src/lib/seedData.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI in .env.local first.');
  process.exit(1);
}
await mongoose.connect(uri);
await Article.deleteMany({});
await Article.insertMany(SEED);
console.log(`Seeded ${SEED.length} articles (${SEED.filter((a) => a.status === 'draft').length} drafts).`);
await mongoose.disconnect();
