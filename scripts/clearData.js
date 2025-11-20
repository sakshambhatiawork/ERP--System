const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const clearData = async () => {
  try {
    await connectDB();

    // Drop all collections
    const collections = await mongoose.connection.db.collections();
    
    console.log('\n🗑️  Clearing all data...\n');
    
    for (let collection of collections) {
      await collection.deleteMany({});
      console.log(`✅ Cleared: ${collection.collectionName}`);
    }

    console.log('\n✅ All data cleared successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
};

clearData();
