require('dotenv').config();
const mongoose = require('mongoose');
const Sale = require('../src/models/Sale');
const Product = require('../src/models/Product');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const addSampleSales = async () => {
  try {
    await connectDB();

    // Get all products
    const products = await Product.find();
    
    if (products.length === 0) {
      console.log('❌ No products found. Please seed products first.');
      process.exit(1);
    }

    console.log(`📦 Found ${products.length} products`);

    // Create some sample sales
    const salesData = [];

    // Sale 1: Laptop
    const laptop = products.find(p => p.name.includes('Laptop'));
    if (laptop && laptop.quantity >= 2) {
      salesData.push({
        items: [{
          product: laptop._id,
          productName: laptop.name,
          quantity: 2,
          priceAtSale: laptop.price,
          subtotal: laptop.price * 2
        }],
        totalAmount: laptop.price * 2,
        totalItems: 1,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        paymentMethod: 'Card',
        status: 'Completed'
      });
    }

    // Sale 2: Mouse
    const mouse = products.find(p => p.name.includes('Mouse'));
    if (mouse && mouse.quantity >= 5) {
      salesData.push({
        items: [{
          product: mouse._id,
          productName: mouse.name,
          quantity: 5,
          priceAtSale: mouse.price,
          subtotal: mouse.price * 5
        }],
        totalAmount: mouse.price * 5,
        totalItems: 1,
        customerName: 'Jane Smith',
        customerEmail: 'jane@example.com',
        paymentMethod: 'Cash',
        status: 'Completed'
      });
    }

    // Sale 3: Keyboard
    const keyboard = products.find(p => p.name.includes('Keyboard'));
    if (keyboard && keyboard.quantity >= 3) {
      salesData.push({
        items: [{
          product: keyboard._id,
          productName: keyboard.name,
          quantity: 3,
          priceAtSale: keyboard.price,
          subtotal: keyboard.price * 3
        }],
        totalAmount: keyboard.price * 3,
        totalItems: 1,
        customerName: 'Bob Johnson',
        customerEmail: 'bob@example.com',
        paymentMethod: 'Card',
        status: 'Completed'
      });
    }

    // Sale 4: Headphones
    const headphones = products.find(p => p.name.includes('Headphones'));
    if (headphones && headphones.quantity >= 1) {
      salesData.push({
        items: [{
          product: headphones._id,
          productName: headphones.name,
          quantity: 1,
          priceAtSale: headphones.price,
          subtotal: headphones.price
        }],
        totalAmount: headphones.price,
        totalItems: 1,
        customerName: 'Alice Brown',
        customerEmail: 'alice@example.com',
        paymentMethod: 'Card',
        status: 'Completed'
      });
    }

    // Sale 5: Webcam
    const webcam = products.find(p => p.name.includes('Webcam'));
    if (webcam && webcam.quantity >= 2) {
      salesData.push({
        items: [{
          product: webcam._id,
          productName: webcam.name,
          quantity: 2,
          priceAtSale: webcam.price,
          subtotal: webcam.price * 2
        }],
        totalAmount: webcam.price * 2,
        totalItems: 1,
        customerName: 'Charlie Davis',
        customerEmail: 'charlie@example.com',
        paymentMethod: 'Cash',
        status: 'Completed'
      });
    }

    if (salesData.length === 0) {
      console.log('⚠️  No sales could be created with available products');
      process.exit(0);
    }

    // Insert sales
    await Sale.insertMany(salesData);
    console.log(`✅ Added ${salesData.length} sample sales`);

    // Update product quantities
    for (const sale of salesData) {
      for (const item of sale.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { quantity: -item.quantity } }
        );
      }
    }
    console.log('✅ Updated product quantities');

    console.log('\n📊 Sample Sales:');
    salesData.forEach((sale, idx) => {
      console.log(`   ${idx + 1}. ${sale.customerName} - $${sale.totalAmount} (${sale.items.length} items)`);
    });

    console.log('\n✅ Sample sales added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding sample sales:', error);
    process.exit(1);
  }
};

addSampleSales();
