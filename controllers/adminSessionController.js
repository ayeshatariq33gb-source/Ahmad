const auth = require('../middleware/adminAuth');

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

function clientKey(req) {
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

exports.login = (req, res) => {
  const now = Date.now();
  const key = clientKey(req);
  const recent = (attempts.get(key) || []).filter(time => now - time < WINDOW_MS);
  attempts.set(key, recent);
  if (recent.length >= MAX_FAILURES) {
    res.set('Retry-After', String(Math.ceil((WINDOW_MS - (now - recent[0])) / 1000)));
    return res.status(429).json({ error: 'Too many failed login attempts. Try again in 15 minutes.' });
  }

  const username = typeof req.body?.username === 'string' && req.body.username.length <= 256 ? req.body.username : '';
  const password = typeof req.body?.password === 'string' && req.body.password.length <= 256 ? req.body.password : '';
  const expectedUser = process.env.ADMIN_USER || '';
  const expectedPass = process.env.ADMIN_PASS || '';
  if (!expectedUser || !expectedPass || auth.isPlaceholder(expectedUser) || auth.isPlaceholder(expectedPass)) {
    return res.status(503).json({ error: 'Set private ADMIN_USER and ADMIN_PASS values in .env.local and Vercel before signing in.' });
  }
  const userMatches = auth.compareCredential(username, expectedUser);
  const passwordMatches = auth.compareCredential(password, expectedPass);
  const valid = Boolean(expectedUser && expectedPass && username && password && userMatches && passwordMatches);

  if (!valid) {
    recent.push(now);
    attempts.set(key, recent);
    // Keep the small in-memory limiter bounded on long-lived local servers.
    if (attempts.size > 10000) {
      for (const [ip, times] of attempts) if (!times.length || now - times[times.length - 1] > WINDOW_MS) attempts.delete(ip);
    }
    return res.status(401).json({ error: 'Username or password is incorrect.' });
  }

  attempts.delete(key);
  try {
    auth.setCookie(res, auth.tokenFor(expectedUser));
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.logout = (req, res) => {
  auth.clearCookie(res);
  res.json({ ok: true });
};

exports.session = (req, res) => res.json({ authenticated: true });
