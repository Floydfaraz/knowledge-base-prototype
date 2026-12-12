import mongoose from 'mongoose';

const cache = globalThis._kbMongoose || (globalThis._kbMongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  cache.promise ||= mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  cache.conn = await cache.promise;
  return cache.conn;
}

export function ser(a) {
  return {
    id: String(a._id),
    title: a.title,
    body: a.body,
    tags: a.tags,
    status: a.status,
    author: a.author,
    createdAt: a.createdAt?.toISOString?.() ?? null,
    updatedAt: a.updatedAt?.toISOString?.() ?? null,
  };
}
