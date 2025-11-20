# ERP Inventory Management System - Backend

A comprehensive REST API for managing inventory, sales, and generating reports for small to medium-scale businesses.

## 🚀 Features

### 1. Product Management
- ✅ Create, Read, Update, Delete (CRUD) products
- ✅ Auto-generate unique SKU codes
- ✅ Category-based product organization
- ✅ Low-stock alerts and monitoring
- ✅ Manual stock adjustment with reason tracking
- ✅ Search and filter products

### 2. Sales Management
- ✅ Create sales transactions with multiple items
- ✅ Automatic inventory reduction on sale
- ✅ Auto-generate unique sale numbers
- ✅ Support for multiple payment methods
- ✅ Sale status management (Completed, Cancelled, Refunded)
- ✅ Automatic stock restoration on cancellation/refund

### 3. Inventory Tracking
- ✅ Real-time stock monitoring
- ✅ Low-stock product alerts
- ✅ Stock value calculations
- ✅ Category-wise inventory summary

### 4. Reporting Module
- ✅ Inventory summary reports
- ✅ Sales summary and analytics
- ✅ Product-wise stock reports
- ✅ Sales trends and patterns
- ✅ Top-selling products analysis
- ✅ Payment method breakdown

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js v5
- **Database**: MongoDB with Mongoose ODM
- **Environment**: dotenv
- **Logging**: Morgan
- **CORS**: Enabled for frontend integration

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- npm or yarn

## ⚙️ Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   - Open `.env` file
   - Replace `YOUR_PASSWORD_HERE` with your actual MongoDB password:
   ```env
   MONGODB_URI=mongodb+srv://sakshambhatia_db_user:YOUR_ACTUAL_PASSWORD@cluster0.p55sujg.mongodb.net/erp_inventory?retryWrites=true&w=majority&appName=Cluster0
   ```

3. **Start the server**:
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

4. **Verify the server is running**:
   - Open browser: http://localhost:5000
   - Health check: http://localhost:5000/api/health

## 📚 API Endpoints

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (supports filters) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product (soft delete) |
| PATCH | `/api/products/:id/adjust-stock` | Manually adjust stock |
| GET | `/api/products/alerts/low-stock` | Get low-stock products |

### Sales

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales` | Get all sales (supports filters) |
| GET | `/api/sales/:id` | Get single sale |
| POST | `/api/sales` | Create new sale |
| PATCH | `/api/sales/:id/status` | Update sale status |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/inventory-summary` | Get inventory summary |
| GET | `/api/reports/sales-summary` | Get sales summary |
| GET | `/api/reports/product-stock` | Get product stock report |
| GET | `/api/reports/sales-trend` | Get sales trend analysis |

## 📝 API Usage Examples

### Create a Product
```json
POST /api/products
{
  "name": "Laptop Dell XPS 15",
  "category": "Electronics",
  "price": 1299.99,
  "quantity": 50,
  "description": "High-performance laptop",
  "lowStockThreshold": 10
}
```

### Create a Sale
```json
POST /api/sales
{
  "items": [
    {
      "product": "product_id_here",
      "quantity": 2
    }
  ],
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "paymentMethod": "Card",
  "notes": "Rush delivery"
}
```

### Adjust Stock
```json
PATCH /api/products/:id/adjust-stock
{
  "adjustment": 50,
  "reason": "New stock received from supplier"
}
```

## 🔍 Query Parameters

### Products
- `category` - Filter by category
- `search` - Search by name, description, or SKU
- `sortBy` - Sort by name, price, or quantity
- `lowStock` - Filter low-stock products (true/false)

### Sales
- `status` - Filter by status (Completed, Cancelled, Refunded)
- `startDate` - Filter sales from date
- `endDate` - Filter sales until date
- `sortBy` - Sort by amount or date

### Reports
- `startDate` - Report start date
- `endDate` - Report end date
- `category` - Filter by category
- `days` - Number of days for trend analysis

## 🗂️ Database Schema

### Product Model
- name (String, required)
- category (String, enum, required)
- price (Number, required)
- quantity (Number, required)
- description (String)
- sku (String, unique, auto-generated)
- lowStockThreshold (Number, default: 10)
- isActive (Boolean, default: true)

### Sale Model
- saleNumber (String, unique, auto-generated)
- items (Array of sale items)
- totalAmount (Number)
- totalItems (Number)
- customerName (String)
- customerEmail (String)
- paymentMethod (String, enum)
- notes (String)
- status (String, enum)

## 🔐 Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
LOW_STOCK_THRESHOLD=10
```

## 🎯 Product Categories

- Electronics
- Clothing
- Food
- Furniture
- Stationery
- Other

## 💳 Payment Methods

- Cash
- Card
- UPI
- Other

## 🚨 Error Handling

The API includes comprehensive error handling:
- Validation errors
- Duplicate key errors
- Invalid ID format errors
- Custom error messages
- 404 for not found routes

## 📊 Response Format

Success Response:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

Error Response:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## 🔄 Transaction Support

Sales operations use MongoDB transactions to ensure data consistency:
- Atomic stock updates
- Rollback on errors
- Data integrity guaranteed

## 📈 Future Enhancements

- User authentication and authorization
- Role-based access control
- PDF/Excel export for reports
- Email notifications for low stock
- Supplier management
- Purchase order tracking
- Barcode integration
- Analytics dashboard

## 👨‍💻 Developer

Saksham Bhatia

## 📄 License

ISC
