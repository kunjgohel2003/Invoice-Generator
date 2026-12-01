# InvoiceG — Modern Full-Stack Invoice & Task Management System

A production-ready full-stack application built with **React**, **Vite**, **Node.js**, **Express**, and **MongoDB (Mongoose)** with strict JWT-based authentication.

---

## 📁 Repository Structure

```text
InvoiceGenerator/
├── backend/                       # Node.js, Express & MongoDB REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # Strict MongoDB connection (fail-fast on startup)
│   │   ├── controllers/
│   │   │   ├── authController.js  # User signup, login, password reset, account deletion
│   │   │   ├── invoiceController.js # Scoped invoice CRUD operations
│   │   │   └── projectController.js # Projects, tasks, and dashboard task metrics
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification & authorization middleware
│   │   │   └── errorHandler.js    # Global error response handler
│   │   ├── models/
│   │   │   ├── User.js            # Mongoose schema with bcrypt hashing
│   │   │   ├── Invoice.js         # Mongoose invoice schema (party, items, amount)
│   │   │   ├── Project.js         # Project management model
│   │   │   └── Task.js            # Task model (priority, status, dueDate)
│   │   ├── routes/
│   │   │   ├── authRoutes.js      # /api/users & /api/auth routes
│   │   │   ├── invoiceRoutes.js   # /api/invoices routes
│   │   │   └── projectRoutes.js   # /api/projects & /api/tasks routes
│   │   ├── utils/
│   │   │   └── jwt.js             # Token signing and verification helpers
│   │   └── server.js              # Server entry point
│   ├── .env                       # Environment configuration
│   ├── .env.example               # Example environment template
│   ├── .gitignore                 # Backend git ignore rules
│   ├── package.json               # Backend dependencies (express, mongoose, bcryptjs, jsonwebtoken, etc.)
│   └── README.md                  # Backend guide
│
├── frontend/                      # React & Vite Frontend
│   ├── public/                    # Static assets & brand icons
│   ├── src/
│   │   ├── components/            # UI components (Sidebar, InvoiceTable, InvoiceForm, Toast, etc.)
│   │   ├── data/                  # Invoice templates & sequence calculations
│   │   ├── routes/                # Pages: Auth, Dashboard, History, InvoiceDetail, Profile
│   │   ├── styles/                # Modular CSS design system & media queries
│   │   ├── utils/                 # Client utilities (auth headers, PDF generator)
│   │   ├── App.jsx                # Router, state manager & API connector
│   │   └── main.jsx               # React DOM entry
│   ├── index.html                 # Main HTML template
│   ├── package.json               # Frontend dependencies & build scripts
│   ├── vite.config.js             # Vite dev server with proxy to backend (/api -> localhost:5000)
│   ├── .gitignore                 # Frontend git ignore rules
│   └── README.md                  # Frontend guide
│
├── package.json                   # Root package configuration
├── vite.config.js                 # Root Vite configuration with /api proxy
├── .gitignore                     # Root git ignore
└── README.md                      # Overall project documentation
```

---

## 🚀 Running the Application

### 1. Start the Backend API (Terminal 1)
```bash
cd backend
npm install
npm run dev
```
- Server starts on `http://localhost:5000`
- Strictly connects to MongoDB (`MONGODB_URI` in `backend/.env`)

### 2. Start the Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
*(Or simply run `npm run dev` directly from the root)*
- Application opens on `http://localhost:5173`
- All `/api` requests are automatically proxied to `http://localhost:5000`

---

## 🧪 Testing & Production Build
To create a production bundle:
```bash
npm run build
```
Builds cleanly with zero errors.
