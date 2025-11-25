const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Product = require('../src/models/Product');
const SerialNumber = require('../src/models/SerialNumber');
const WarrantyClaim = require('../src/models/WarrantyClaim');

const testSerialTracking = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clean up existing test data
    console.log('🧹 Cleaning up existing test data...');
    await Product.deleteMany({ name: { $in: ['iPhone 15 Pro', 'MacBook Pro M3', 'AirPods Pro'] } });
    await SerialNumber.deleteMany({});
    await WarrantyClaim.deleteMany({});
    console.log('✅ Cleanup complete\n');

    // Step 1: Create serialized products
    console.log('📦 Step 1: Creating serialized products...');
    
    const iPhone = await Product.create({
      name: 'iPhone 15 Pro',
      category: 'Electronics',
      price: 999,
      quantity: 0,
      description: 'Latest iPhone with A17 Pro chip',
      isSerialTracked: true,
      warrantyPeriodMonths: 12,
      location: 'Main Warehouse',
      lowStockThreshold: 5,
    });
    console.log(`✅ Created iPhone 15 Pro (ID: ${iPhone._id})`);

    const macbook = await Product.create({
      name: 'MacBook Pro M3',
      category: 'Electronics',
      price: 1999,
      quantity: 0,
      description: 'MacBook Pro with M3 chip',
      isSerialTracked: true,
      warrantyPeriodMonths: 24,
      location: 'Main Warehouse',
      lowStockThreshold: 3,
    });
    console.log(`✅ Created MacBook Pro M3 (ID: ${macbook._id})\n`);

    // Step 2: Add serial numbers (bulk)
    console.log('🔢 Step 2: Adding serial numbers (bulk import)...');
    
    const iPhoneSerials = await SerialNumber.insertMany([
      {
        product: iPhone._id,
        serialNumber: 'IPHONE-SN-001',
        imei: '123456789012345',
        location: 'Main Warehouse',
        status: 'in_stock',
        purchasePrice: 850,
        warrantyPeriodMonths: 12,
      },
      {
        product: iPhone._id,
        serialNumber: 'IPHONE-SN-002',
        imei: '123456789012346',
        location: 'Main Warehouse',
        status: 'in_stock',
        purchasePrice: 850,
        warrantyPeriodMonths: 12,
      },
      {
        product: iPhone._id,
        serialNumber: 'IPHONE-SN-003',
        imei: '123456789012347',
        location: 'Main Warehouse',
        status: 'in_stock',
        purchasePrice: 850,
        warrantyPeriodMonths: 12,
      },
    ]);
    console.log(`✅ Added ${iPhoneSerials.length} iPhone serial numbers`);

    const macbookSerials = await SerialNumber.insertMany([
      {
        product: macbook._id,
        serialNumber: 'MBP-SN-001',
        location: 'Main Warehouse',
        status: 'in_stock',
        purchasePrice: 1600,
        warrantyPeriodMonths: 24,
      },
      {
        product: macbook._id,
        serialNumber: 'MBP-SN-002',
        location: 'Main Warehouse',
        status: 'in_stock',
        purchasePrice: 1600,
        warrantyPeriodMonths: 24,
      },
    ]);
    console.log(`✅ Added ${macbookSerials.length} MacBook serial numbers\n`);

    // Update product quantities
    iPhone.quantity = iPhoneSerials.length;
    await iPhone.save();
    macbook.quantity = macbookSerials.length;
    await macbook.save();
    console.log('✅ Updated product quantities\n');

    // Step 3: Simulate a sale (mark serial as sold)
    console.log('💰 Step 3: Simulating a sale...');
    
    const soldSerial = iPhoneSerials[0];
    soldSerial.status = 'sold';
    soldSerial.saleDate = new Date();
    soldSerial.customer = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1-555-0123',
    };
    await soldSerial.save();
    
    iPhone.quantity -= 1;
    await iPhone.save();
    
    console.log(`✅ Sold iPhone with serial: ${soldSerial.serialNumber}`);
    console.log(`   Customer: ${soldSerial.customer.name}\n`);

    // Step 4: Create warranty claims
    console.log('🛡️ Step 4: Creating warranty claims...');
    
    const claim1 = await WarrantyClaim.create({
      serialNumber: soldSerial._id,
      product: iPhone._id,
      customer: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1-555-0123',
        address: '123 Main St, San Francisco, CA 94102',
      },
      issueType: 'defective',
      issueDescription: 'Screen flickering when brightness is above 80%. Started happening 2 weeks after purchase.',
      priority: 'high',
      status: 'submitted',
    });
    console.log(`✅ Created warranty claim: ${claim1.claimNumber}`);
    console.log(`   Issue: ${claim1.issueType} - ${claim1.issueDescription.substring(0, 50)}...\n`);

    // Update serial status to warranty_claim
    soldSerial.status = 'warranty_claim';
    await soldSerial.save();

    // Create another claim (already approved)
    const claim2 = await WarrantyClaim.create({
      serialNumber: iPhoneSerials[1]._id,
      product: iPhone._id,
      customer: {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1-555-0124',
        address: '456 Oak Ave, San Francisco, CA 94103',
      },
      issueType: 'malfunction',
      issueDescription: 'Battery draining very fast, only lasts 3 hours.',
      priority: 'medium',
      status: 'approved',
      resolution: 'repair',
      resolutionDetails: 'Battery replacement approved',
      estimatedCompletionDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      assignedTo: 'Tech Support Team',
    });
    console.log(`✅ Created approved warranty claim: ${claim2.claimNumber}`);
    console.log(`   Resolution: ${claim2.resolution} - ${claim2.resolutionDetails}\n`);

    // Step 5: Add repair history
    console.log('🔧 Step 5: Adding repair history...');
    
    const repairSerial = macbookSerials[0];
    repairSerial.status = 'in_repair';
    repairSerial.repairHistory.push({
      date: new Date(),
      issue: 'Keyboard keys not responsive',
      resolution: 'Replaced keyboard assembly',
      cost: 250,
      repairedBy: 'Apple Authorized Service',
    });
    await repairSerial.save();
    console.log(`✅ Added repair history for MacBook serial: ${repairSerial.serialNumber}\n`);

    // Step 6: Create some serial numbers with expiring warranties
    console.log('⏰ Step 6: Creating serial numbers with expiring warranties...');
    
    const expiringSerial = await SerialNumber.create({
      product: iPhone._id,
      serialNumber: 'IPHONE-SN-EXPIRING',
      imei: '123456789012399',
      location: 'Main Warehouse',
      status: 'sold',
      purchasePrice: 850,
      warrantyStartDate: new Date(Date.now() - 330 * 24 * 60 * 60 * 1000), // 330 days ago
      warrantyPeriodMonths: 12,
      saleDate: new Date(Date.now() - 330 * 24 * 60 * 60 * 1000),
      customer: {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        phone: '+1-555-0125',
      },
    });
    console.log(`✅ Created serial with expiring warranty: ${expiringSerial.serialNumber}`);
    console.log(`   Warranty days remaining: ${expiringSerial.warrantyDaysRemaining}`);
    console.log(`   Status: ${expiringSerial.warrantyStatus}\n`);

    // Display Summary
    console.log('📊 Summary:');
    console.log('═══════════════════════════════════════════════');
    
    const totalSerials = await SerialNumber.countDocuments();
    const inStockSerials = await SerialNumber.countDocuments({ status: 'in_stock' });
    const soldSerials = await SerialNumber.countDocuments({ status: 'sold' });
    const inRepairSerials = await SerialNumber.countDocuments({ status: 'in_repair' });
    const warrantyClaimSerials = await SerialNumber.countDocuments({ status: 'warranty_claim' });
    const totalClaims = await WarrantyClaim.countDocuments();
    
    console.log(`📦 Total Products Created: 2`);
    console.log(`🔢 Total Serial Numbers: ${totalSerials}`);
    console.log(`   - In Stock: ${inStockSerials}`);
    console.log(`   - Sold: ${soldSerials}`);
    console.log(`   - In Repair: ${inRepairSerials}`);
    console.log(`   - Warranty Claim: ${warrantyClaimSerials}`);
    console.log(`🛡️ Total Warranty Claims: ${totalClaims}`);
    console.log('═══════════════════════════════════════════════\n');

    console.log('✅ Test data created successfully!\n');
    console.log('🌐 Next Steps:');
    console.log('1. Start backend: npm start');
    console.log('2. Start frontend: npm run dev');
    console.log('3. Navigate to:');
    console.log('   - http://localhost:3000/serial-numbers');
    console.log('   - http://localhost:3000/warranty-claims');
    console.log('4. Try searching, filtering, and viewing details');
    console.log('5. Update warranty claim statuses\n');

    mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    mongoose.connection.close();
    process.exit(1);
  }
};

testSerialTracking();
