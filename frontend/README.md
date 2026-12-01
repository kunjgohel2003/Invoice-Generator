# Invoice Generator — Frontend

Modern, responsive invoice generator built with **React**, **Vite**, and **Vanilla CSS**, communicating directly with the Express REST API and MongoDB backend.

## 📁 Architecture & File Structure

```text
frontend/
├── public/                     # Static assets and icons
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── ConfirmDialog.jsx   # Modal confirmation dialog
│   │   ├── Icons.jsx           # SVG icon components
│   │   ├── InvoiceForm.jsx     # Invoice creation & editing form
│   │   ├── InvoiceTable.jsx    # Table, status badge dropdown, and item listings
│   │   ├── Sidebar.jsx         # App navigation and user account card
│   │   └── Toast.jsx           # Toast notification alerts
│   ├── data/
│   │   └── invoices.js         # Invoice models & sequential ID generation logic
│   ├── routes/                 # Main page views
│   │   ├── Auth.jsx            # Sign In / Sign Up with security hint & recovery
│   │   ├── Dashboard.jsx       # Overview metrics and recent activity
│   │   ├── History.jsx         # Invoice list, search, status filter & bulk deletion
│   │   ├── InvoiceDetail.jsx   # Detailed invoice preview and PDF export
│   │   └── Profile.jsx         # Account settings (username, password, deletion)
│   ├── styles/                 # Modular design system & media queries
│   │   ├── app.css             # Base typography, layout, buttons, and shell
│   │   ├── auth.css            # Auth view styling, animations, and inputs
│   │   ├── invoice-overrides.css # Table, invoice card, and tablet/mobile rules
│   │   └── profile.css         # Account settings and responsive layout
│   ├── utils/                  # Client utility functions
│   │   ├── auth.js             # Session management, JWT auth headers & password checks
│   │   └── pdfExport.js        # PDF generation helpers via jsPDF & html2canvas
│   ├── App.jsx                 # Main application state, routing, and REST API sync
│   └── main.jsx                # React root mount entry
├── index.html                  # HTML entry point
├── package.json                # Frontend dependencies and npm scripts
├── vite.config.js              # Vite config with backend proxy (/api -> http://localhost:5000)
└── .gitignore                  # Git ignore rules for frontend
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
The Vite development server runs at `http://localhost:5173` and proxies all `/api` requests directly to `http://localhost:5000`.

### 3. Production Build
```bash
npm run build
```
