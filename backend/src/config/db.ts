import mongoose from 'mongoose';

let isMongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/space-war';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    isMongoConnected = true;
    console.log('[DB] Connected to MongoDB:', uri);
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn(
      '[DB] MongoDB not reachable — running with in-memory persistence fallback. Set MONGODB_URI to persist to MongoDB.'
    );
    return false;
  }
}

export function getMongoStatus(): boolean {
  return isMongoConnected && mongoose.connection.readyState === 1;
}
