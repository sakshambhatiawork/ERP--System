const cron = require('node-cron');
const Product = require('../models/Product');
const User = require('../models/User');
const { sendLowStockAlert } = require('./emailService');
const { sendLowStockWhatsApp } = require('./whatsappService');

// Check for low stock products and send notifications
const checkLowStock = async () => {
  try {
    // Find all low stock products
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
    });

    if (lowStockProducts.length === 0) {
      console.log('✅ No low stock products found');
      return;
    }

    console.log(`⚠️  Found ${lowStockProducts.length} low stock products`);

    // Get all admin users
    const admins = await User.find({ role: 'admin', isActive: true });

    if (admins.length === 0) {
      console.log('⚠️  No admin users found to notify');
      return;
    }

    // Send notifications to each admin
    for (const admin of admins) {
      // Send email
      if (admin.email) {
        await sendLowStockAlert(lowStockProducts, admin.email);
      }

      // Send WhatsApp (if phone number is available)
      if (admin.phone) {
        await sendLowStockWhatsApp(lowStockProducts, admin.phone);
      }
    }

    console.log('✅ Low stock notifications sent successfully');
  } catch (error) {
    console.error('❌ Error checking low stock:', error.message);
  }
};

// Schedule daily low stock check (every day at 9 AM)
const scheduleLowStockCheck = () => {
  // Run at 9:00 AM every day
  cron.schedule('0 9 * * *', async () => {
    console.log('🔔 Running scheduled low stock check...');
    await checkLowStock();
  });

  console.log('✅ Low stock check scheduled for 9:00 AM daily');
};

// Manual trigger for low stock check
const triggerLowStockCheck = async () => {
  console.log('🔔 Manual low stock check triggered...');
  await checkLowStock();
};

module.exports = {
  scheduleLowStockCheck,
  triggerLowStockCheck,
  checkLowStock,
};
