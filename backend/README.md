# Invoice Generator — Backend REST API

A scalable Node.js, Express, and MongoDB backend supporting JWT authentication, project management, tasks, and invoice operations.

## 📁 Architecture & File Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB Mongoose connection handler
│   ├── controllers/
│   │   ├── authController.js   # Signup, login, password reset, account deletion
│   │   ├── invoiceController.js# Invoice CRUD operations & user scoping
│   │   └── projectController.js# Projects, tasks, and dashboard counts
│   ├── middleware/
│   │   ├── auth.js             # JWT bearer verification and optional fallback
│   │   └── errorHandler.js     # Centralized error handler
│   ├── models/
│   │   ├── User.js             # Mongoose User model with bcrypt password hashing
│   │   ├── Invoice.js          # Mongoose Invoice model
│   │   ├── Project.js          # Project model for task organization
│   │   └── Task.js             # Task model (priority, status, due date)
│   ├── routes/
│   │   ├── authRoutes.js       # /api/users & /api/auth routes
│   │   ├── invoiceRoutes.js    # /api/invoices routes
│   │   └── projectRoutes.js    # /api/projects, /api/tasks & dashboard
│   ├── utils/
│   │   └── jwt.js              # Token signing & verification
│   └── server.js               # Express application entry point
├── .env                        # Environment configurations
├── .env.example                # Example environment file
├── .gitignore                  # Git ignore rules (node_modules, .env)
└── package.json                # Dependencies and run scripts
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment (.env)
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/invoice_generator
JWT_SECRET=supersecret_jwt_key_invoice_generator_2026_dev
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Start Server
```bash
npm run dev
```
Server runs at `http://localhost:5000`.
