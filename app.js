const express = require('express');
const path = require('path');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminAuth = require('./middleware/adminAuth');

const app = express();
app.disable('x-powered-by');
const publicDir = path.join(__dirname, 'public');
// Help visitors who mistakenly treat the public folder name as part of the URL.
app.get('/public/index.html/admin', (req, res) => res.redirect(302, '/admin'));
app.get('/public/index.html', (req, res) => res.redirect(302, '/'));
app.get(['/admin', '/admin.html', '/__private/admin'], (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (!adminAuth.validSession(req)) return res.sendFile(path.join(publicDir, 'admin-login.html'));
  return res.sendFile(path.join(publicDir, 'admin.html'));
});
app.use(express.static(publicDir, { index: 'index.html', maxAge: 0, dotfiles: 'deny' }));

app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);
app.get('/status', (req, res) => res.sendFile(path.join(__dirname, 'public', 'status.html')));
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  const status = error.status || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  res.status(status).json({ error: status === 500 ? 'Server error. Please try again.' : error.message });
});

module.exports = app;
