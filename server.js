require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./src/config/database');
const errorHandler = require('./src/middleware/errorHandler');
const notFound = require('./src/middleware/notFound');
const { scheduleLowStockCheck } = require('./src/services/notificationService');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');
const saleRoutes = require('./src/routes/saleRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const locationRoutes = require('./src/routes/locationRoutes');
const stockMovementRoutes = require('./src/routes/stockMovementRoutes');
const productLocationRoutes = require('./src/routes/productLocationRoutes');
const serialNumberRoutes = require('./src/routes/serialNumberRoutes');
const warrantyRoutes = require('./src/routes/warrantyRoutes');
const quotationRoutes = require('./src/routes/quotationRoutes');
const purchaseOrderRoutes = require('./src/routes/purchaseOrderRoutes');
const supplierRoutes = require('./src/routes/supplierRoutes');

// Initialize express app
const app = express();

// Connect to database
connectDB();

// Start notification scheduler
scheduleLowStockCheck();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'ERP Inventory Management System API',
    version: '1.0.0',
    status: 'Running',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/stock-movements', stockMovementRoutes);
app.use('/api/product-locations', productLocationRoutes);
app.use('/api/serial-numbers', serialNumberRoutes);
app.use('/api/warranty-claims', warrantyRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/suppliers', supplierRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`📊 Health Check: http://localhost:${PORT}/api/health\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  process.exit(1);
});
