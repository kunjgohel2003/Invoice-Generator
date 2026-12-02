# InvoiceG — Frontend

Modern, responsive invoice generator built with **React**, **Vite**, and **Vanilla CSS**, communicating with the Express REST API and MongoDB backend.

---

## 📁 Architecture & File Structure

```text
frontend/
├── public/
│   ├── favicon.svg               # SVG favicon
│   └── logo.png                  # Brand logo
├── src/
│   ├── api/
│   │   └── index.js              # REST API client (invoiceApi, authApi)
│   ├── components/
│   │   ├── ConfirmDialog.jsx     # Modal confirmation dialog
│   │   ├── Icons.jsx             # SVG icon components
│   │   ├── InvoiceForm.jsx       # Invoice creation & editing form
│   │   ├── InvoiceTable.jsx      # Desktop table & mobile card list with status dropdown
│   │   ├── Sidebar.jsx           # App navigation and user account card
│   │   ├── Toast.jsx             # Toast notification alerts
│   │   └── index.js              # Component barrel exports
│   ├── data/
│   │   └── invoices.js           # Invoice defaults & sequential ID helpers
│   ├── routes/
│   │   ├── Auth.jsx              # Sign In / Sign Up with security hint recovery
│   │   ├── Dashboard.jsx         # Overview metrics and recent invoices
│   │   ├── History.jsx           # Search, status filter, sort, delete & bulk PDF export
│   │   ├── InvoiceDetail.jsx     # Invoice preview, Print & Download PDF
│   │   ├── Profile.jsx           # Account settings (username, password, account deletion)
│   │   └── index.js              # Route barrel exports
│   ├── styles/
│   │   ├── app.css               # Base typography, layout, buttons, and shell
│   │   ├── auth.css              # Auth view styling and responsive layout
│   │   ├── invoice-overrides.css # Invoice cards, table layout, @media print & PDF styles
│   │   └── profile.css           # Profile page styling
│   ├── utils/
│   │   ├── auth.js               # JWT token/session storage, auth headers & password validation
│   │   └── pdfExport.js          # Combined multi-invoice PDF export via jsPDF & html2canvas
│   ├── App.jsx                   # Main application state, routing, and API sync
│   └── main.jsx                  # React root mount entry
├── .env.example                  # Environment template (VITE_API_URL)
├── .gitignore                    # Frontend git ignore rules
├── index.html                    # HTML entry point
├── package.json                  # Dependencies (react, react-router-dom, jspdf, html2canvas)
├── vercel.json                   # Vercel SPA rewrite configuration
└── vite.config.js                # Vite config with /api proxy to http://localhost:5000
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment (`.env`)
Copy `.env.example` to `.env`:
```env
# Leave empty in local development to use Vite's /api proxy.
# Set to your deployed backend origin in production (no trailing slash):
VITE_API_URL=
```

### 3. Run Development Server
```bash
npm run dev
```
Runs at `http://localhost:5173` and proxies all `/api` requests to `http://localhost:5000`.

### 4. Production Build & Preview
```bash
npm run build
npm run preview
```
