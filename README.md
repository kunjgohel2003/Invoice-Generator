# InvoiceG — Full-Stack Invoice & Project Management System

A full-stack invoicing application built with **React**, **Vite**, **Node.js**, **Express**, and **MongoDB (Mongoose)** featuring JWT authentication, user-scoped invoice management, synchronized Print & PDF export, and responsive desktop/mobile views.

---

## 📁 Repository Structure

```text
InvoiceGenerator/
├── backend/                          # Node.js, Express & MongoDB REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB Mongoose connection (fail-fast on startup)
│   │   ├── controllers/
│   │   │   ├── authController.js     # Signup, login, security hint, password reset, profile & account deletion
│   │   │   ├── invoiceController.js  # User-scoped invoice CRUD operations
│   │   │   └── projectController.js  # Projects, tasks, and dashboard metrics
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT verification (authenticateToken & optionalAuth with fallback)
│   │   │   └── errorHandler.js       # Centralized Express error handler
│   │   ├── models/
│   │   │   ├── User.js               # User schema with bcrypt password hashing & hint recovery
│   │   │   ├── Invoice.js            # Invoice schema (parties, line items, taxes, status, roundOff)
│   │   │   ├── Project.js            # Project management model
│   │   │   └── Task.js               # Task model (priority, status, dueDate)
│   │   ├── routes/
│   │   │   ├── index.js              # Central API router (/users, /auth, /invoices, /)
│   │   │   ├── authRoutes.js         # Auth, profile, and account deletion routes
│   │   │   ├── invoiceRoutes.js      # Invoice CRUD routes
│   │   │   └── projectRoutes.js      # Projects, tasks, and dashboard metrics routes
│   │   ├── utils/
│   │   │   └── jwt.js                # JWT signing and verification helpers
│   │   └── server.js                 # Express app, CORS, health check, and server bootstrap
│   ├── .env.example                  # Backend environment variable template
│   ├── .gitignore                    # Backend git ignore rules
│   ├── package.json                  # Backend dependencies and scripts
│   └── README.md                     # Backend documentation
│
├── frontend/                         # React & Vite Frontend
│   ├── public/                       # Static assets (logo.png, favicon.svg)
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js              # Fetch wrappers for invoiceApi & authApi
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx     # Confirmation modal dialog
│   │   │   ├── Icons.jsx             # SVG icon components
│   │   │   ├── InvoiceForm.jsx       # Invoice create/edit form with drag-and-drop line items
│   │   │   ├── InvoiceTable.jsx      # Responsive table (desktop) & card list (mobile) with status dropdown
│   │   │   ├── Sidebar.jsx           # Navigation sidebar & user profile card
│   │   │   ├── Toast.jsx             # Toast notifications
│   │   │   └── index.js              # Component barrel exports
│   │   ├── data/
│   │   │   └── invoices.js           # Invoice ID generation & template helpers
│   │   ├── routes/
│   │   │   ├── Auth.jsx              # Sign In, Sign Up, and security hint password recovery
│   │   │   ├── Dashboard.jsx         # Summary metrics & recent invoices
│   │   │   ├── History.jsx           # Search, status filter, sort, bulk delete & Download All PDF
│   │   │   ├── InvoiceDetail.jsx     # Invoice preview, Print & Download PDF (1:1 A4 layout)
│   │   │   ├── Profile.jsx           # Username/password updates & account deletion
│   │   │   └── index.js              # Route barrel exports
│   │   ├── styles/
│   │   │   ├── app.css               # Base layout, typography, buttons, and shell
│   │   │   ├── auth.css              # Authentication page styles
│   │   │   ├── invoice-overrides.css # Invoice preview, print (@media print), PDF & responsive styles
│   │   │   └── profile.css           # Profile page styles
│   │   ├── utils/
│   │   │   ├── auth.js               # JWT token/session storage, auth headers & password validation
│   │   │   └── pdfExport.js          # Multi-invoice combined PDF export via jsPDF & html2canvas
│   │   ├── App.jsx                   # Routing, app state & API synchronization
│   │   └── main.jsx                  # React DOM entry point
│   ├── .env.example                  # Frontend environment variable template
│   ├── .gitignore                    # Frontend git ignore rules
│   ├── index.html                    # HTML entry point
│   ├── package.json                  # Frontend dependencies & Vite scripts
│   ├── vercel.json                   # SPA rewrite rules for Vercel
│   ├── vite.config.js                # Vite config with /api proxy to http://localhost:5000
│   └── README.md                     # Frontend documentation
│
├── package.json                      # Root workspace scripts (dev, dev:backend, build, preview, install:all)
├── vercel.json                       # Root Vercel SPA rewrite configuration
├── .gitignore                        # Root git ignore rules
└── README.md                         # Project documentation
```

---

## ✨ Key Features

- **JWT Authentication & Account Recovery:** Sign up, log in, update username/password, delete account, and reset forgotten passwords using a security hint question.
- **Invoice Management:** Create, edit, view, filter, sort, and delete invoices with line-item drag-and-drop ordering, GST/tax calculation, round-off, and `Paid` / `Due` status toggling.
- **Synchronized Print & PDF Export:** 1:1 A4 Print (`@media print`) and single/bulk PDF download (`jsPDF` + `html2canvas`) with automatic single-page fitting and clean two-card multi-page splitting.
- **Responsive UI:** Fixed-layout desktop table with single-line ellipsis truncation on long names/descriptions and dedicated mobile cards under `680px`.

---

## 🚀 Running the Application

### 1. Install Dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Configure Environment Variables
- Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, and `CLIENT_URL`.
- Copy `frontend/.env.example` to `frontend/.env` (leave `VITE_API_URL=` empty for local Vite proxy, or set it to your deployed backend URL in production).

### 3. Start Backend & Frontend
In Terminal 1 (Backend on `http://localhost:5000`):
```bash
npm run dev:backend
```

In Terminal 2 (Frontend on `http://localhost:5173`, proxying `/api` to `http://localhost:5000`):
```bash
npm run dev
```

---

## 🧪 Production Build

```bash
npm run build
```
Builds the production bundle into `frontend/dist/`.
