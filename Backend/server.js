const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const path = require('path');
const fs = require('fs');
const app = express();

// ============================================
// PRODUCTION CONFIGURATION
// Domain: kifaaxcomputers.com
// IP: 68.183.31.91
// ============================================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from Frontend/dist
app.use(express.static(path.join(__dirname, '../Frontend/dist')));

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ============================================
// CORS CONFIGURATION - Production
// ============================================
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'https://kifaaxcomputers.com',
  'http://kifaaxcomputers.com',
  'https://www.kifaaxcomputers.com',
  'http://www.kifaaxcomputers.com',
  'http://68.183.31.91',
  'https://68.183.31.91'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(null, true); // Allow all in production but log
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With', 
    'Accept',
    'Origin',
    'X-CSRF-Token'
  ],
  exposedHeaders: ['Content-Type', 'Authorization']
};

// Apply CORS middleware before all routes
app.use(cors(corsOptions));

// Handle preflight requests for all routes
app.options('*', cors(corsOptions));

// ============================================
// Static file serving for uploads
// ============================================
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================
// Import Routes
// ============================================
const NewCustomerRoutes = require("./Routes/NewCustomerRoutes");
const customersRoutes = require("./Routes/CustomersRoutes");
const solvedRoutes = require("./Routes/solvedRoutes");
const unsolvedRoutes = require("./Routes/unsolvedRoutes");
const takenRoutes = require("./Routes/takenRoutes");
const allCustomersRoutes = require('./routes/AllCustomersRoutes');
const ServiceBudgetRoutes = require("./Routes/ServiceBudgetRoutes");
const itemProfitRoutes = require('./Routes/ItemProfitRoutes');
const itemCostRoutes = require('./Routes/ItemCostRoutes');
const userRoutes = require('./Routes/userRoutes');
const messagesRoutes = require('./Routes/messagesRouter');
const inventoryRoutes = require('./Routes/inventoryRoutes');
const expensesRoutes = require('./Routes/expensesRoutes');  
const netIncomeRoutes = require('./Routes/netIncomeRoutes');
const userManagementRoutes = require('./Routes/userManagementRoutes');
const profileRoutes = require('./Routes/profileRoutes');
const studentRoutes = require('./Routes/studentRoutes');

// ============================================
// API Routes
// ============================================
app.use("/api", NewCustomerRoutes);
app.use("/api", customersRoutes);
app.use("/api", solvedRoutes);
app.use("/api", unsolvedRoutes);
app.use("/api", takenRoutes);
app.use('/api', allCustomersRoutes);
app.use("/api", ServiceBudgetRoutes);
app.use('/api', itemProfitRoutes);
app.use("/api", itemCostRoutes);
app.use('/api', userRoutes);
app.use('/api', messagesRoutes);
app.use("/api", inventoryRoutes);
app.use("/api", expensesRoutes);  
app.use("/api", netIncomeRoutes);
app.use('/api/admin', userManagementRoutes);
app.use('/api', profileRoutes);
app.use('/api/students', studentRoutes);

// ============================================
// Health Check Endpoint
// ============================================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    server: 'kifaaxcomputers.com',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// ============================================
// Error handling middleware
// ============================================
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  
  if (err.message === 'Not allowed by CORS') {
    res.status(403).json({ 
      success: false, 
      msg: 'CORS error: Origin not allowed' 
    });
  } else {
    res.status(500).json({ 
      success: false, 
      msg: err.message || 'Internal server error' 
    });
  }
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    msg: `API endpoint not found: ${req.originalUrl}`
  });
});

// ============================================
// React fallback - MUST be after all API routes
// ============================================
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../Frontend/dist/index.html"));
});

// ============================================
// MongoDB Connection
// ============================================
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/Kifaax";

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    console.log(`📀 Database: ${mongoose.connection.name}`);
    console.log(`🔗 Connection string: ${MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')}`);
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// Handle MongoDB disconnection
mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

// ============================================
// Graceful shutdown
// ============================================
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('MongoDB connection closed');
  process.exit(0);
});

// ============================================
// Start Server
// ============================================
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'; // Listen on all interfaces

app.listen(PORT, HOST, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🚀 Kifaax Computers & Repairing Server                ║
║                                                          ║
║   📍 Server: http://${HOST}:${PORT}                      ║
║   🌐 Domain: https://kifaaxcomputers.com                ║
║   📡 IP: 68.183.31.91                                   ║
║                                                          ║
║   ✅ Server is running successfully                     ║
║   🕐 Started at: ${new Date().toISOString()}            ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
  `);
});