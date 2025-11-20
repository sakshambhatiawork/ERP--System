const Product = require('../models/Product');
const Sale = require('../models/Sale');
const Location = require('../models/Location');

// @desc    Get inventory summary report
// @route   GET /api/reports/inventory-summary
// @access  Public
const getInventorySummary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
    });
    
    const stockByCategory = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        },
      },
      { $sort: { totalValue: -1 } },
    ]);

    // Stock by location
    const stockByLocation = await Product.aggregate([
      { $match: { isActive: true, location: { $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$location',
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        },
      },
      { $sort: { totalQuantity: -1 } },
    ]);

    // Get location details with capacity
    const locations = await Location.find({ isActive: true }).select('name type capacity currentStock');
    
    const totalStockValue = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          value: { $sum: { $multiply: ['$price', '$quantity'] } },
          quantity: { $sum: '$quantity' },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        lowStockProducts,
        totalStockQuantity: totalStockValue[0]?.quantity || 0,
        totalStockValue: totalStockValue[0]?.value || 0,
        stockByCategory,
        stockByLocation,
        locations,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating inventory summary',
      error: error.message,
    });
  }
};

// @desc    Get sales summary report
// @route   GET /api/reports/sales-summary
// @access  Public
const getSalesSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }
    
    const totalSales = await Sale.countDocuments({
      ...dateFilter,
      status: 'Completed',
    });
    
    const salesData = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalItemsSold: { $sum: '$totalItems' },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]);
    
    const topSellingProducts = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          productName: { $first: '$items.productName' },
          totalQuantitySold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' },
        },
      },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
    ]);
    
    const salesByPaymentMethod = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalSales,
        totalRevenue: salesData[0]?.totalRevenue || 0,
        totalItemsSold: salesData[0]?.totalItemsSold || 0,
        averageOrderValue: salesData[0]?.averageOrderValue || 0,
        topSellingProducts,
        salesByPaymentMethod,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating sales summary',
      error: error.message,
    });
  }
};

// @desc    Get product-wise stock report
// @route   GET /api/reports/product-stock
// @access  Public
const getProductStockReport = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    
    let query = { isActive: true };
    if (category) query.category = category;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$lowStockThreshold'] };
    }
    
    const products = await Product.find(query)
      .select('name category sku quantity price lowStockThreshold')
      .sort({ quantity: 1 });
    
    const report = products.map((product) => ({
      id: product._id,
      name: product.name,
      category: product.category,
      sku: product.sku,
      quantity: product.quantity,
      price: product.price,
      stockValue: product.quantity * product.price,
      lowStockThreshold: product.lowStockThreshold,
      isLowStock: product.quantity <= product.lowStockThreshold,
    }));
    
    res.status(200).json({
      success: true,
      count: report.length,
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating product stock report',
      error: error.message,
    });
  }
};

// @desc    Get daily sales trend
// @route   GET /api/reports/sales-trend
// @access  Public
const getSalesTrend = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const salesTrend = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: 'Completed',
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalItems: { $sum: '$totalItems' },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    res.status(200).json({
      success: true,
      data: salesTrend,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating sales trend',
      error: error.message,
    });
  }
};

// @desc    Export sales report (CSV format)
// @route   GET /api/reports/export/sales
// @access  Public
const exportSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, format = 'csv' } = req.query;
    
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const sales = await Sale.find(query)
      .populate('items.product', 'name category sku')
      .sort({ createdAt: -1 });
    
    if (format === 'csv') {
      // Generate CSV
      let csv = 'Sale Number,Date,Customer,Items,Total Amount,Payment Method,Status\n';
      
      sales.forEach(sale => {
        const date = new Date(sale.createdAt).toLocaleDateString();
        const items = sale.items.map(item => `${item.productName}(${item.quantity})`).join('; ');
        csv += `${sale.saleNumber},${date},${sale.customerName || 'N/A'},${items},${sale.totalAmount},${sale.paymentMethod || 'N/A'},${sale.status}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=sales-report-${Date.now()}.csv`);
      return res.send(csv);
    } else {
      // Return JSON
      res.status(200).json({
        success: true,
        count: sales.length,
        data: sales,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting sales report',
      error: error.message,
    });
  }
};

// @desc    Export inventory report (CSV format)
// @route   GET /api/reports/export/inventory
// @access  Public
const exportInventoryReport = async (req, res) => {
  try {
    const { format = 'csv', category } = req.query;
    
    let query = { isActive: true };
    if (category) query.category = category;
    
    const products = await Product.find(query).sort({ name: 1 });
    
    if (format === 'csv') {
      // Generate CSV
      let csv = 'SKU,Product Name,Category,Location,Barcode,Batch Number,Price,Quantity,Low Stock Threshold,Stock Value,Status\n';
      
      products.forEach(product => {
        const stockValue = product.price * product.quantity;
        const status = product.quantity === 0 ? 'Out of Stock' : 
                      product.quantity <= product.lowStockThreshold ? 'Low Stock' : 'In Stock';
        csv += `${product.sku || 'N/A'},${product.name},${product.category},${product.location || 'N/A'},${product.barcode || 'N/A'},${product.batchNumber || 'N/A'},${product.price},${product.quantity},${product.lowStockThreshold},${stockValue.toFixed(2)},${status}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=inventory-report-${Date.now()}.csv`);
      return res.send(csv);
    } else {
      // Return JSON
      res.status(200).json({
        success: true,
        count: products.length,
        data: products,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error exporting inventory report',
      error: error.message,
    });
  }
};

module.exports = {
  getInventorySummary,
  getSalesSummary,
  getProductStockReport,
  getSalesTrend,
  exportSalesReport,
  exportInventoryReport,
};
