const mongoose = require('mongoose');
const User = require('../src/models/User');
require('dotenv').config();

const createAdminUser = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://sakshambhatia24:oM34GHBbpGdM7WLe@cluster0.kfijb.mongodb.net/erp_inventory?retryWrites=true&w=majority&appName=Cluster0');
    
    console.log('Connected to MongoDB...');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@erp.com' });
    
    if (adminExists) {
      console.log('Admin user already exists!');
      console.log('Email: admin@erp.com');
      console.log('Password: admin123');
      await mongoose.connection.close();
      return;
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@erp.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
    });

    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@erp.com');
    console.log('Password: admin123');
    console.log('Role:', admin.role);

    await mongoose.connection.close();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdminUser();
