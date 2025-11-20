const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Send low stock alert email
const sendLowStockAlert = async (products, adminEmail) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('⚠️  Email credentials not configured. Skipping email notification.');
      return { success: false, message: 'Email not configured' };
    }

    const transporter = createTransporter();

    const productList = products.map(p => 
      `• ${p.name} - Current Stock: ${p.quantity} (Threshold: ${p.lowStockThreshold})`
    ).join('\n');

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: adminEmail,
      subject: '🚨 Low Stock Alert - ERP System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1f2937 0%, #111827 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">⚠️ Low Stock Alert</h1>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              The following products are running low on stock and need attention:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
              <pre style="color: #1f2937; margin: 0; font-family: monospace; white-space: pre-wrap;">${productList}</pre>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
              Please restock these items as soon as possible to avoid stockouts.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/products" 
                 style="background: #1f2937; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; display: inline-block;">
                View Inventory
              </a>
            </div>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p>This is an automated notification from your ERP System</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Low stock alert email sent to ${adminEmail}`);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, message: error.message };
  }
};

// Send product created notification
const sendProductAddedNotification = async (product, adminEmail) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      return { success: false, message: 'Email not configured' };
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: adminEmail,
      subject: '✅ New Product Added - ERP System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">✅ New Product Added</h1>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h2 style="color: #1f2937; margin-top: 0;">${product.name}</h2>
              <p style="color: #6b7280;"><strong>Category:</strong> ${product.category}</p>
              <p style="color: #6b7280;"><strong>Price:</strong> ₹${product.price}</p>
              <p style="color: #6b7280;"><strong>Initial Stock:</strong> ${product.quantity}</p>
              ${product.description ? `<p style="color: #6b7280;"><strong>Description:</strong> ${product.description}</p>` : ''}
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, message: error.message };
  }
};

module.exports = {
  sendLowStockAlert,
  sendProductAddedNotification,
};
