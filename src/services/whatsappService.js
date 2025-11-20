const twilio = require('twilio');

// Initialize Twilio client
const createTwilioClient = () => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    return null;
  }
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
};

// Send low stock WhatsApp alert
const sendLowStockWhatsApp = async (products, adminPhone) => {
  try {
    const client = createTwilioClient();
    
    if (!client) {
      console.log('⚠️  Twilio credentials not configured. Skipping WhatsApp notification.');
      return { success: false, message: 'WhatsApp not configured' };
    }

    const productList = products.map(p => 
      `• ${p.name}: ${p.quantity} units (Alert at ${p.lowStockThreshold})`
    ).join('\n');

    const message = `🚨 *Low Stock Alert*\n\n` +
      `The following products need restocking:\n\n` +
      `${productList}\n\n` +
      `Please restock these items soon.`;

    await client.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${adminPhone}`,
      body: message,
    });

    console.log(`✅ WhatsApp alert sent to ${adminPhone}`);
    return { success: true, message: 'WhatsApp sent successfully' };
  } catch (error) {
    console.error('❌ Error sending WhatsApp:', error.message);
    return { success: false, message: error.message };
  }
};

// Send product added WhatsApp notification
const sendProductAddedWhatsApp = async (product, adminPhone) => {
  try {
    const client = createTwilioClient();
    
    if (!client) {
      return { success: false, message: 'WhatsApp not configured' };
    }

    const message = `✅ *New Product Added*\n\n` +
      `Name: ${product.name}\n` +
      `Category: ${product.category}\n` +
      `Price: ₹${product.price}\n` +
      `Stock: ${product.quantity} units`;

    await client.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${adminPhone}`,
      body: message,
    });

    return { success: true, message: 'WhatsApp sent successfully' };
  } catch (error) {
    console.error('❌ Error sending WhatsApp:', error.message);
    return { success: false, message: error.message };
  }
};

module.exports = {
  sendLowStockWhatsApp,
  sendProductAddedWhatsApp,
};
