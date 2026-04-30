require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  try {
    console.log('📦 Initializing database...');

    // Read schema file
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Connect to MySQL (without specifying database initially)
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'password',
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL');

    // Create database
    const dbName = process.env.DB_NAME || 'nyayaai';
    console.log(`📝 Creating database: ${dbName}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);

    // Select database
    console.log(`🗂️  Selecting database: ${dbName}`);
    await connection.query(`USE ${dbName}`);

    // Execute schema
    console.log('📋 Running schema SQL...');
    const statements = schema.split(';').filter(stmt => stmt.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }

    console.log('✅ Database initialized successfully!');
    console.log('🎉 All tables created!');

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
  }
}

initDatabase();
