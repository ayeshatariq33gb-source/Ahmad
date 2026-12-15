const mongoose = require('mongoose');
const cache = global._mongo || (global._mongo = { conn: null, promise: null });

module.exports = async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI set nahi hai');
  try {
    if (!cache.promise) cache.promise = mongoose.connect(process.env.MONGODB_URI, { dbName: 'alrehman' }).then(async connection => {
      const Course = require('../models/Course');
      await Course.seedDefaults();
      return connection;
    });
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (e) {
    cache.promise = null;
    throw e;
  }
};
