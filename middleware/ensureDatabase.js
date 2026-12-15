const connectDB = require('../config/db');

module.exports = async function ensureDatabase(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};
