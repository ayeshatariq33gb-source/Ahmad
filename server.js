const app = require('./app');
const connectDB = require('./config/db');
const fs = require('fs');
const path = require('path');

// Load local settings without an additional dependency. Existing environment
// variables take precedence over values in .env.local or .env.
for (const filename of ['.env.local', '.env']) {
  const file = path.join(__dirname, filename);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Al Rehman website running at http://localhost:${port}`);
  connectDB().catch(error => console.error('Database setup required:', error.message));
});
