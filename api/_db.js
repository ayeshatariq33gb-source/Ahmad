const { MongoClient } = require('mongodb');
let clientPromise;
module.exports = async function getCol() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured');
  if (!clientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    clientPromise = client.connect().catch(error => {
      clientPromise = undefined;
      throw error;
    });
  }
  const client = await clientPromise;
  return client.db('alrehman').collection('admissions');
};
