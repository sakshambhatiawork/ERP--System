require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const ProductLocation = require('../src/models/ProductLocation');

const migrateToMultiLocation = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all products
    const products = await Product.find({ isActive: true });
    console.log(`📦 Found ${products.length} products to migrate`);

    let migrated = 0;
    let skipped = 0;

    for (const product of products) {
      if (product.location && product.quantity > 0) {
        // Check if ProductLocation record already exists
        const existing = await ProductLocation.findOne({
          product: product._id,
          location: product.location,
        });

        if (!existing) {
          await ProductLocation.create({
            product: product._id,
            location: product.location,
            quantity: product.quantity,
            batchNumber: product.batchNumber,
          });
          migrated++;
          console.log(`✅ Migrated: ${product.name} (${product.quantity} units at ${product.location})`);
        } else {
          skipped++;
          console.log(`⏭️  Skipped: ${product.name} (already exists)`);
        }
      } else {
        skipped++;
        console.log(`⚠️  Skipped: ${product.name} (no location or zero quantity)`);
      }
    }

    console.log(`\n✅ Migration complete!`);
    console.log(`📊 Migrated: ${migrated}`);
    console.log(`⏭️  Skipped: ${skipped}`);
    console.log(`📦 Total: ${products.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

migrateToMultiLocation();
