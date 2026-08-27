const mongoose = require('mongoose');

// Reuse the connection across serverless invocations (important on Vercel,
// where a fresh connection per request would exhaust MongoDB Atlas limits).
let cached = global._smartattend_mongoose;
if (!cached) {
  cached = global._smartattend_mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not set. Add it in your Vercel project settings or .env file.');
    }
    cached.promise = mongoose.connect(uri, { bufferCommands: false }).then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
