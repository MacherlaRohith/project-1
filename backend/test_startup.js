const { execSync } = require('child_process');
const fs = require('fs');
try {
  const out = execSync('node src/server.js', { encoding: 'utf-8' });
  fs.writeFileSync('server_test.log', out);
} catch (err) {
  fs.writeFileSync('server_test.log', err.stdout + '\n' + err.stderr + '\n' + err.message);
}
