const mongoose = require('mongoose');
const User = require('../src/models/User');
require('dotenv').config();

const updateAdminContact = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');

    const admin = await User.findOne({ email: 'admin@erp.com' });
    
    if (!admin) {
      console.log('❌ Admin user not found!');
      await mongoose.connection.close();
      return;
    }

    // Update email to progneur
    admin.email = 'sakshambhatia@progneur.com';
    
    // Update phone to valid format (update with your real WhatsApp number)
    // Format: +[country_code][number] (no spaces, brackets, or dashes)
    admin.phone = '+919876543210';  // ← UPDATE THIS with your WhatsApp number
    
    await admin.save();

    console.log('✅ Admin contact updated!');
    console.log('Email:', admin.email);
    console.log('Phone:', admin.phone);
    console.log('\n⚠️  Make sure to update the phone number with your actual WhatsApp number!');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

updateAdminContact();
