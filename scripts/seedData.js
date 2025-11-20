const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Sample products
const sampleProducts = [
  {
    name: 'Dell Laptop XPS 15',
    category: 'Electronics',
    price: 125000,
    quantity: 25,
    description: 'High-performance laptop with 16GB RAM and 512GB SSD',
    lowStockThreshold: 5
  },
  {
    name: 'HP Printer LaserJet',
    category: 'Electronics',
    price: 18000,
    quantity: 15,
    description: 'Black and white laser printer',
    lowStockThreshold: 3
  },
  {
    name: 'Office Chair Executive',
    category: 'Furniture',
    price: 8500,
    quantity: 30,
    description: 'Ergonomic office chair with lumbar support',
    lowStockThreshold: 10
  },
  {
    name: 'Notebook A4 Size',
    category: 'Stationery',
    price: 150,
    quantity: 200,
    description: '200 pages ruled notebook',
    lowStockThreshold: 50
  },
  {
    name: 'Wireless Mouse Logitech',
    category: 'Electronics',
    price: 1500,
    quantity: 8,
    description: 'Wireless optical mouse',
    lowStockThreshold: 10
  },
  {
    name: 'Coffee Maker',
    category: 'Other',
    price: 3500,
    quantity: 12,
    description: 'Automatic coffee maker',
    lowStockThreshold: 5
  },
  {
    name: 'Desk Lamp LED',
    category: 'Furniture',
    price: 2200,
    quantity: 20,
    description: 'Adjustable LED desk lamp',
    lowStockThreshold: 5
  },
  {
    name: 'Pen Set Premium',
    category: 'Stationery',
    price: 500,
    quantity: 100,
    description: 'Set of 10 premium ballpoint pens',
    lowStockThreshold: 20
  },
  {
    name: 'Monitor 24 inch',
    category: 'Electronics',
    price: 15000,
    quantity: 3,
    description: 'Full HD LED monitor',
    lowStockThreshold: 5
  },
  {
    name: 'Keyboard Mechanical',
    category: 'Electronics',
    price: 4500,
    quantity: 18,
    description: 'RGB mechanical gaming keyboard',
    lowStockThreshold: 8
  }
];

async function seedProducts() {
  console.log('🌱 Starting to seed products...\n');
  
  try {
    // Check if backend is running
    await axios.get(`${API_URL}/health`);
    console.log('✅ Backend is running\n');
    
    // Delete all existing data first
    console.log('🗑️  Clearing existing data...\n');
    try {
      // Get all products and delete them
      const productsRes = await axios.get(`${API_URL}/products`);
      for (const product of productsRes.data.data) {
        await axios.delete(`${API_URL}/products/${product._id}`);
      }
      console.log('✅ Deleted all existing products');
      console.log('⚠️  Note: Sales data cannot be deleted (no delete endpoint)\n');
    } catch (error) {
      console.log('⚠️  No existing data to clear\n');
    }
    
    let successCount = 0;
    let failCount = 0;
    
    for (const product of sampleProducts) {
      try {
        const response = await axios.post(`${API_URL}/products`, product);
        console.log(`✅ Created: ${product.name}`);
        successCount++;
      } catch (error) {
        console.log(`❌ Failed: ${product.name} - ${error.message}`);
        failCount++;
      }
    }
    
    console.log(`\n✅ Seeding complete!`);
    console.log(`   Created: ${successCount} products`);
    console.log(`   Failed: ${failCount} products`);
    
    // Create multiple sample sales for better graph visualization
    console.log('\n🛒 Creating sample sales...');
    try {
      // Get products
      const productsRes = await axios.get(`${API_URL}/products`);
      if (productsRes.data.data.length > 0) {
        const products = productsRes.data.data;
        
        // Create 10 sales over the last 7 days
        const salesData = [
          {
            items: [{ product: products[0]._id, quantity: 2 }],
            customerName: 'User 1',
            customerEmail: 'user1@example.com',
            paymentMethod: 'Card',
            notes: 'Laptop purchase'
          },
          {
            items: [
              { product: products[1]._id, quantity: 1 },
              { product: products[4]._id, quantity: 3 }
            ],
            customerName: 'User 2',
            customerEmail: 'user2@example.com',
            paymentMethod: 'UPI',
            notes: 'Office supplies'
          },
          {
            items: [
              { product: products[2]._id, quantity: 5 },
              { product: products[6]._id, quantity: 2 }
            ],
            customerName: 'User 3',
            customerEmail: 'user3@example.com',
            paymentMethod: 'Cash',
            notes: 'Furniture order'
          },
          {
            items: [{ product: products[3]._id, quantity: 50 }],
            customerName: 'User 4',
            customerEmail: 'user4@example.com',
            paymentMethod: 'Card',
            notes: 'Bulk notebooks'
          },
          {
            items: [
              { product: products[8]._id, quantity: 1 },
              { product: products[9]._id, quantity: 2 }
            ],
            customerName: 'User 5',
            customerEmail: 'user5@example.com',
            paymentMethod: 'UPI',
            notes: 'Computer accessories'
          },
          {
            items: [{ product: products[0]._id, quantity: 1 }],
            customerName: 'User 6',
            customerEmail: 'user6@example.com',
            paymentMethod: 'Card',
            notes: 'Laptop for office'
          },
          {
            items: [
              { product: products[7]._id, quantity: 20 },
              { product: products[3]._id, quantity: 30 }
            ],
            customerName: 'User 7',
            customerEmail: 'user7@example.com',
            paymentMethod: 'Cash',
            notes: 'Stationery bulk order'
          },
          {
            items: [
              { product: products[5]._id, quantity: 2 },
              { product: products[2]._id, quantity: 3 }
            ],
            customerName: 'User 8',
            customerEmail: 'user8@example.com',
            paymentMethod: 'UPI',
            notes: 'Office equipment'
          },
          {
            items: [{ product: products[1]._id, quantity: 2 }],
            customerName: 'User 9',
            customerEmail: 'user9@example.com',
            paymentMethod: 'Card',
            notes: 'Printers for department'
          },
          {
            items: [
              { product: products[4]._id, quantity: 5 },
              { product: products[9]._id, quantity: 3 }
            ],
            customerName: 'User 10',
            customerEmail: 'user10@example.com',
            paymentMethod: 'UPI',
            notes: 'Electronics purchase'
          }
        ];
        
        let saleCount = 0;
        for (const sale of salesData) {
          try {
            await axios.post(`${API_URL}/sales`, sale);
            saleCount++;
            console.log(`✅ Sale ${saleCount} created`);
          } catch (error) {
            console.log(`❌ Failed to create sale: ${error.message}`);
          }
        }
        
        console.log(`\n✅ Created ${saleCount} sample sales`);
      }
    } catch (error) {
      console.log(`❌ Failed to create sales: ${error.message}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('   Make sure the backend is running on http://localhost:5000');
  }
}

seedProducts();
