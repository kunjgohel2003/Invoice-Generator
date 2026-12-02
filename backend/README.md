# InvoiceG — Backend REST API

Node.js, Express, and MongoDB (Mongoose) backend supporting JWT authentication, user-scoped invoice CRUD, projects, tasks, and dashboard metrics.

---

## 📁 Architecture & File Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection handler
│   ├── controllers/
│   │   ├── authController.js     # Register, login, hint recovery, profile update & account deletion
│   │   ├── invoiceController.js  # User-scoped invoice CRUD operations
│   │   └── projectController.js  # Projects, tasks, and dashboard counts
│   ├── middleware/
│   │   ├── auth.js               # authenticateToken & optionalAuth (Bearer JWT + header/query fallback)
│   │   └── errorHandler.js       # Centralized Express error handler
│   ├── models/
│   │   ├── User.js               # User schema with bcrypt password hashing
│   │   ├── Invoice.js            # Invoice schema (parties, items, taxes, amount, roundOff, status)
│   │   ├── Project.js            # Project schema
│   │   └── Task.js               # Task schema (priority, status, dueDate)
│   ├── routes/
│   │   ├── index.js              # Central API router
│   │   ├── authRoutes.js         # /api/users & /api/auth routes
│   │   ├── invoiceRoutes.js      # /api/invoices routes
│   │   └── projectRoutes.js      # /api/projects, /api/tasks & /api/dashboard/metrics
│   ├── utils/
│   │   └── jwt.js                # JWT signing (generateToken) & verification (verifyToken)
│   └── server.js                 # Express entry point, CORS, and /api/health endpoint
├── .env.example                  # Environment variable template
├── .gitignore                    # Git ignore rules (node_modules, .env)
└── package.json                  # Dependencies (express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv)
```

---

## 🔌 API Endpoints

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Server health status & timestamp |
| **Auth** | `POST /api/users/register` | Register a new user and return JWT |
| **Auth** | `POST /api/users/login` | Authenticate user and return JWT |
| **Auth** | `GET /api/users/hint` | Retrieve security hint question for username |
| **Auth** | `POST /api/users/reset-password` | Reset password using security hint answer |
| **Profile** | `POST\|PUT /api/users/profile` | Update username and/or password (returns refreshed JWT) |
| **Account** | `DELETE /api/users/account` | Delete user account and associated invoices |
| **Invoices** | `GET /api/invoices` | List invoices scoped to authenticated user |
| **Invoices** | `POST /api/invoices` | Create a new invoice |
| **Invoices** | `PUT /api/invoices/:id` | Update an existing invoice |
| **Invoices** | `DELETE /api/invoices/:id` | Delete an invoice by ID |
| **Projects** | `GET\|POST /api/projects` | List or create projects |
| **Tasks** | `GET\|POST /api/tasks` | List or create tasks |
| **Metrics** | `GET /api/dashboard/metrics` | Get project and task counts |

*(Auth routes are mounted under both `/api/users` and `/api/auth`.)*

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment (`.env`)
Copy `.env.example` to `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/invoice_generator
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Run Server
```bash
npm run dev     # Development with node --watch
npm start       # Production
npm run build   # Syntax check (node --check src/server.js)
```
Server listens on `http://localhost:5000` (or `PORT`).
