
const crypto = require('crypto');
const { ObjectId } = require('mongodb');
const getCol = require('./_db');
const h = v => crypto.createHash('sha256').update(String(v)).digest();

function authorized(req) {
  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASS;
  const header = req.headers.authorization || '';
  if (!username || !password || !header.startsWith('Basic ')) return false;
  let raw;
  try { raw = Buffer.from(header.slice(6), 'base64').toString('utf8'); }
  catch { return false; }
  const i = raw.indexOf(':');
  const u = raw.slice(0, i), p = raw.slice(i + 1);
  return i > -1 &&
    crypto.timingSafeEqual(h(u), h(process.env.ADMIN_USER || '')) &&
    crypto.timingSafeEqual(h(p), h(process.env.ADMIN_PASS || ''));
}

module.exports = async (req, res) => {
  if (!authorized(req)) return res.status(401).json({ error: 'Galat username ya password' });
  if (!['GET', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const col = await getCol();
    if (req.method === 'GET') {
      const rows = await col.find({}).sort({ createdAt: -1 }).limit(1000).toArray();
      return res.status(200).json({ rows });
    }
    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (typeof id !== 'string' || !ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid admission ID' });
      const result = await col.deleteOne({ _id: new ObjectId(id) });
      if (!result.deletedCount) return res.status(404).json({ error: 'Admission not found' });
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
};
