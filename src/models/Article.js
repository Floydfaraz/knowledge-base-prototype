import mongoose from 'mongoose';

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 5000 },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    author: { type: String, default: 'Demo Editor' },
  },
  { timestamps: true }
);
ArticleSchema.index({ tags: 1 });

export default mongoose.models.Article || mongoose.model('Article', ArticleSchema);
