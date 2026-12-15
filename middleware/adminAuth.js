const crypto = require('crypto');

const COOKIE_NAME = 'alrehman_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const isPlaceholder = value => /choose-a-unique|replace-this|your-admin|example-secret/i.test(String(value || ''));
const secret = () => {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || isPlaceholder(process.env.SESSION_SECRET)) {
    throw new Error('Set SESSION_SECRET to a private random value of at least 32 characters in .env.local and Vercel.');
  }
  return process.env.SESSION_SECRET;
};
const sign = value => crypto.createHmac('sha256', secret()).update(value).digest();
const equal = (a, b) => {
  const left = crypto.createHash('sha256').update(String(a)).digest();
  const right = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
};

function tokenFor(username) {
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url');
  return `${payload}.${sign(payload).toString('base64url')}`;
}

function tokenFrom(req) {
  const cookies = (req.headers.cookie || '').split(';');
  const item = cookies.map(value => value.trim()).find(value => value.startsWith(`${COOKIE_NAME}=`));
  return item ? item.slice(COOKIE_NAME.length + 1) : '';
}

function validSession(req) {
  try {
    const [payload, encodedSignature, extra] = tokenFrom(req).split('.');
    if (!payload || !encodedSignature || extra) return false;
    const received = Buffer.from(encodedSignature, 'base64url');
    const expected = sign(payload);
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.sub === process.env.ADMIN_USER && Number.isInteger(data.exp) && data.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}

function setCookie(res, token) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`);
}

function clearCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`);
}

function requireAdmin(req, res, next) {
  if (!validSession(req)) return res.status(401).json({ error: 'Admin session required.' });
  next();
}

module.exports = requireAdmin;
module.exports.validSession = validSession;
module.exports.tokenFor = tokenFor;
module.exports.setCookie = setCookie;
module.exports.clearCookie = clearCookie;
module.exports.compareCredential = equal;
module.exports.isPlaceholder = isPlaceholder;
