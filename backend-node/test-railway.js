const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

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
  console.log('Connected to Railway MySQL!');

  const schemaPath = path.join(__dirname, 'database', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    try {
      await conn.execute(stmt);
      const preview = stmt.replace(/\s+/g, ' ').substring(0, 60);
      console.log('OK:', preview + '...');
    } catch (e) {
      console.log('SKIP:', e.message.substring(0, 80));
    }
  }

  const [tables] = await conn.execute('SHOW TABLES');
  console.log('\nTables created:', tables.map(t => Object.values(t)[0]).join(', '));
  await conn.end();
  console.log('Done!');
}

run().catch(e => console.error('Fatal:', e.message));
