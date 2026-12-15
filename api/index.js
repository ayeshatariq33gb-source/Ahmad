const app = require('../app');

module.exports = (req, res) => {
  if (req.query?.path) {
    const params = new URLSearchParams(req.url.split('?')[1] || '');
    const route = params.get('path');
    params.delete('path');
    req.url = route === 'private/admin'
      ? `/__private/admin${params.size ? `?${params}` : ''}`
      : `/api/${route}${params.size ? `?${params}` : ''}`;
  }
  return app(req, res);
};
