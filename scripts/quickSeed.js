require('dotenv').config();
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/erp_inventory', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 0 },
  description: String,
  lowStockThreshold: { type: Number, default: 20 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

// Sample data
const sampleProducts = [
  {
    name: 'Laptop Pro 15"',
    category: 'Electronics',
    price: 1200,
    quantity: 45,
    description: 'High-performance laptop with 16GB RAM',
    lowStockThreshold: 10
  },
  {
    name: 'Wireless Mouse',
    category: 'Accessories',
    price: 30,
    quantity: 150,
    description: 'Ergonomic wireless mouse',
    lowStockThreshold: 20
  },
  {
    name: 'USB-C Cable',
    category: 'Accessories',
    price: 20,
    quantity: 8,
    description: 'High-speed USB-C cable 2m',
    lowStockThreshold: 20
  },
  {
    name: 'Monitor 27"',
    category: 'Electronics',
    price: 450,
    quantity: 0,
    description: '4K UHD Monitor',
    lowStockThreshold: 5
  },
  {
    name: 'Keyboard Mechanical',
    category: 'Accessories',
    price: 120,
    quantity: 62,
    description: 'RGB mechanical keyboard',
    lowStockThreshold: 15
  },
  {
    name: 'Headphones Wireless',
    category: 'Audio',
    price: 200,
    quantity: 28,
    description: 'Noise-canceling headphones',
    lowStockThreshold: 10
  },
  {
    name: 'Webcam HD',
    category: 'Electronics',
    price: 80,
    quantity: 35,
    description: '1080p HD webcam',
    lowStockThreshold: 10
  },
  {
    name: 'Desk Lamp LED',
    category: 'Accessories',
    price: 45,
    quantity: 12,
    description: 'Adjustable LED desk lamp',
    lowStockThreshold: 15
  },
];

const seedDatabase = async () => {
  try {
    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert sample products
    const result = await Product.insertMany(sampleProducts);
    console.log(`✅ Inserted ${result.length} products`);

    console.log('\n📦 Sample Products:');
    result.forEach(product => {
      console.log(`   - ${product.name} ($${product.price}) - Stock: ${product.quantity}`);
    });

    console.log('\n✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
