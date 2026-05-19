require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const caseRoutes = require('./routes/caseRoutes');
const lawyerRoutes = require('./routes/lawyerRoutes');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize app
const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
    : ['http://localhost:3000', 'http://localhost:5500', 'http://127.0.0.1:5500', 'null'],
  credentials: true,
}));

// Allow file:// origin (when frontend is opened directly as a file)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || origin === 'null') {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/case', caseRoutes);
app.use('/api/lawyer', lawyerRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

// Sync database then start server
const db = require('./models');

async function startServer() {
  try {
    // Test connection first
    await db.sequelize.authenticate();
    console.log('✅ Database connection established');

    // Sync tables (create if not exist)
    await db.sequelize.sync({ force: false });
    console.log('✅ Database tables synced');

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📧 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    process.on('SIGTERM', () => {
      server.close(() => process.exit(0));
    });

  } catch (err) {
    console.error('❌ Startup failed:', err.message);
    console.error('DB Host:', process.env.DB_HOST);
    console.error('DB Port:', process.env.DB_PORT);
    console.error('DB Name:', process.env.DB_NAME);
    console.error('DB User:', process.env.DB_USER);
    process.exit(1);
  }
}

startServer();

module.exports = app;
