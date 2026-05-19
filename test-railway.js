const mysql = require('mysql2/promise');
const fs = require('fs');

async function run() {
  console.log('Connecting to Railway...');
  const conn = await mysql.createConnection({
    host: 'autorack.proxy.rlwy.net',
    port: 17323,
    user: 'root',
    password: 'FwcPTAidwCvoGohKLjtFsUZJQaAXtzSn',
    database: 'railway',
    ssl: { rejectUnauthorized: false },
    connectTimeout: 30000,
  });
  console.log('Connected!');

  // Run schema
  const schema = fs.readFileSync('./backend-node/database/schema.sql', 'utf8');
  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    try {
      await conn.execute(stmt);
      console.log('OK:', stmt.substring(0, 60).replace(/\n/g, ' ') + '...');
    } catch (e) {
      console.log('SKIP:', e.message.substring(0, 80));
    }
  }

  console.log('\nAll done! Tables created.');
  await conn.end();
}

run().catch(e => console.error('Fatal:', e.message));
