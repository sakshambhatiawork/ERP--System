const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAPIs() {
  console.log('🚀 Testing Backend APIs...\n');

  try {
    // Test Inventory Summary
    console.log('📦 Testing Inventory Summary API...');
    const inventory = await axios.get(`${BASE_URL}/reports/inventory-summary`);
    console.log('✅ Inventory Summary:', JSON.stringify(inventory.data, null, 2));
    console.log('\n---\n');

    // Test Sales Summary
    console.log('💰 Testing Sales Summary API...');
    const sales = await axios.get(`${BASE_URL}/reports/sales-summary?days=30`);
    console.log('✅ Sales Summary:', JSON.stringify(sales.data, null, 2));
    console.log('\n---\n');

    // Test Sales Trend
    console.log('📈 Testing Sales Trend API...');
    const trend = await axios.get(`${BASE_URL}/reports/sales-trend?days=7`);
    console.log('✅ Sales Trend:', JSON.stringify(trend.data, null, 2));
    console.log('\n---\n');

    // Test Products
    console.log('🏷️  Testing Products API...');
    const products = await axios.get(`${BASE_URL}/products`);
    console.log(`✅ Products: Found ${products.data.data.length} products`);
    console.log('\n---\n');

    // Test Sales
    console.log('🛒 Testing Sales API...');
    const allSales = await axios.get(`${BASE_URL}/sales`);
    console.log(`✅ Sales: Found ${allSales.data.data.length} sales`);
    console.log('\n---\n');

    console.log('✅ All Backend APIs are working successfully! 🎉');
  } catch (error) {
    console.error('❌ Error testing APIs:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testAPIs();
