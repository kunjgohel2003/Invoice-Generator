import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import { Sidebar, ConfirmDialog, InvoiceForm, Toast } from "./components";
import { Dashboard, History, InvoiceDetail, Auth, Profile } from "./routes";
import { generateNextInvoiceNumber } from "./data/invoices";
import { invoiceApi } from "./api";
import {
  getCurrentUser,
  setCurrentUser as persistCurrentUser,
  clearCurrentUser,
} from "./utils/auth";

// Scrolls window and main scroll containers to the top on every route change or page load
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const contentEl = document.querySelector(".content");
    if (contentEl) contentEl.scrollTop = 0;
    const bodyEl = document.documentElement || document.body;
    if (bodyEl) bodyEl.scrollTop = 0;
  }, [pathname]);

  return null;
}

function InvoiceLoadingState({ label = "Loading invoice..." }) {
  return (
    <div className="invoices-loading-state detail-loading" role="status" aria-live="polite">
      <div className="loading-orbit" aria-hidden="true">
        <span className="loading-ring loading-ring-outer" />
        <span className="loading-ring loading-ring-inner" />
      </div>
      <h3>{label}</h3>
      <p>Fetching your invoice records from the server</p>
    </div>
  );
}

// Handles the form page for both Create and Edit modes via URL :id
function CreateInvoiceRoute({ invoices, saveInvoice, notify, currentUser, isLoadingInvoices }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const editingInvoice = id
    ? invoices.find((invoice) => invoice.id === id)
    : null;

  if (id && !editingInvoice && isLoadingInvoices) {
    return <InvoiceLoadingState label="Loading invoice..." />;
  }

  const formKey = editingInvoice
    ? `edit-${editingInvoice.id}`
    : `new-${invoices.map((inv) => inv.id || inv.number).join("_")}-${location.key || "root"}`;

  return (
    <InvoiceForm
      key={formKey}
      initialInvoice={editingInvoice}
      existingInvoices={invoices}
      currentUser={currentUser}
      onBack={() =>
        navigate(editingInvoice ? `/invoice/${editingInvoice.id}` : "/")
      }
      onSave={async (form) => {
        const savedId = await saveInvoice(form, editingInvoice);
        navigate(`/invoice/${savedId}`);
      }}
      onNotify={notify}
    />
  );
}

// Finds invoice by :id and displays details (or redirects if not found after loading)
function InvoiceDetailRoute({ invoices, onDelete, notify, onStatusChange, isLoadingInvoices }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const invoice = invoices.find((item) => item.id === id);

  if (!invoice) {
    if (isLoadingInvoices) {
      return <InvoiceLoadingState label="Loading invoice..." />;
    }
    return <Navigate to="/history" replace />;
  }

  return (
    <InvoiceDetail
      invoice={invoice}
      onBack={() => navigate("/history")}
      onEdit={() => navigate(`/invoice/${invoice.id}/edit`)}
      onDelete={() => onDelete([invoice.id])}
      onNotify={notify}
      onStatusChange={onStatusChange}
    />
  );
}

// Configures all page routes and navigation paths
function AppRoutes({
  invoices,
  setInvoices,
  isLoadingInvoices,
  currentUser,
  selected,
  setSelected,
  notify,
  confirmDelete,
  updateStatus,
  handleLogout,
  handleUserUpdate,
  handleAccountDeleted,
  handleClearInvoices,
}) {
  const navigate = useNavigate();

  // Calculates totals, saves directly to Express REST API & MongoDB, updates state
  const saveInvoice = async (form, editingInvoice) => {
    const wasEditing = Boolean(editingInvoice);
    const invoiceYear = form.invoiceDate
      ? new Date(form.invoiceDate).getFullYear()
      : new Date().getFullYear();
    const id =
      editingInvoice?.id ||
      form.number?.trim() ||
      generateNextInvoiceNumber(invoices, invoiceYear);

    const cleanedItems = (form.items || []).map((it) => ({
      ...it,
      unitPrice: Number(String(it.unitPrice || 0).replace(/,/g, "")),
      quantity: Number(String(it.quantity || 0).replace(/,/g, "")),
      tax: Math.min(40, Math.max(0, Number(it.tax || 0))),
    }));
    const exactAmount = cleanedItems.reduce(
      (total, item) =>
        total +
        Number(item.unitPrice || 0) *
          Number(item.quantity || 0) *
          (1 + Number(item.tax || 0) / 100),
      0,
    );
    const amount = Math.round(exactAmount);
    const roundOff = Number((amount - exactAmount).toFixed(2));
    const savedInvoice = {
      ...form,
      id,
      number: id,
      username: currentUser?.username,
      items: cleanedItems,
      roundOff,
      client: form.billedTo?.name || form.client || "Client",
      initials: (form.billedTo?.name || form.client || "IN")
        .slice(0, 2)
        .toUpperCase(),
      detail: (() => {
        const descs = cleanedItems
          .map((it) => it?.description?.trim())
          .filter(Boolean);
        if (descs.length === 1) return descs[0];
        if (descs.length === 2) return `${descs[0]}, ${descs[1]}`;
        if (descs.length > 2) return `${descs[0]}, ${descs[1]} ...`;
        return form.detail || "Invoice items";
      })(),
      date:
        form.invoiceDate || form.date || new Date().toISOString().slice(0, 10),
      amount,
      status:
        form.status === "Sent"
          ? "Due"
          : form.status || editingInvoice?.status || "Due",
    };

    try {
      if (wasEditing) {
        await invoiceApi.update(id, savedInvoice);
      } else {
        await invoiceApi.create(savedInvoice);
      }

      setInvoices((current) =>
        editingInvoice
          ? current.map((inv) => (inv.id === id ? savedInvoice : inv))
          : [savedInvoice, ...current]
      );

      notify(
        wasEditing ? "Invoice edited successfully" : "Invoice saved successfully",
      );
    } catch (err) {
      notify("Error saving invoice to database", "error");
      console.error(err);
    }

    return id;
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Dashboard
            invoices={invoices}
            isLoading={isLoadingInvoices}
            currentUser={currentUser}
            onCreate={() => navigate("/create")}
            onOpen={(invoice) => navigate(`/invoice/${invoice.id}`)}
            onEdit={(invoice) => navigate(`/invoice/${invoice.id}/edit`)}
            onViewAll={() => navigate("/history")}
          />
        }
      />
      <Route
        path="/create"
        element={
          <CreateInvoiceRoute
            invoices={invoices}
            saveInvoice={saveInvoice}
            notify={notify}
            currentUser={currentUser}
            isLoadingInvoices={isLoadingInvoices}
          />
        }
      />
      <Route
        path="/invoice/:id"
        element={
          <InvoiceDetailRoute
            invoices={invoices}
            onDelete={confirmDelete}
            notify={notify}
            onStatusChange={updateStatus}
            isLoadingInvoices={isLoadingInvoices}
          />
        }
      />
      <Route
        path="/invoice/:id/edit"
        element={
          <CreateInvoiceRoute
            invoices={invoices}
            saveInvoice={saveInvoice}
            notify={notify}
            currentUser={currentUser}
            isLoadingInvoices={isLoadingInvoices}
          />
        }
      />
      <Route
        path="/history"
        element={
          <History
            invoices={invoices}
            isLoading={isLoadingInvoices}
            selected={selected}
            onSelect={setSelected}
            onOpen={(invoice) => navigate(`/invoice/${invoice.id}`)}
            onEdit={(invoice) => navigate(`/invoice/${invoice.id}/edit`)}
            onDelete={() => confirmDelete(selected)}
            onDeleteSingle={(id) => confirmDelete([id])}
            onStatusChange={updateStatus}
            onBack={() => navigate("/")}
            currentUser={currentUser}
            onNotify={notify}
          />
        }
      />
      <Route
        path="/profile"
        element={
          <Profile
            currentUser={currentUser}
            invoices={invoices}
            onUserUpdate={handleUserUpdate}
            onAccountDeleted={handleAccountDeleted}
            onLogout={handleLogout}
            onNotify={notify}
            onClearInvoices={handleClearInvoices}
          />
        }
      />
      <Route path="/account" element={<Navigate to="/profile" replace />} />
      <Route path="/auth" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Root component managing app-wide state, toasts, and dialogs
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [invoices, setInvoices] = useState([]);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true);
  const [selected, setSelected] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteIds, setDeleteIds] = useState([]);
  const [toast, setToast] = useState(null);

  // Validate active session and fetch user invoices strictly from Express / MongoDB
  useEffect(() => {
    if (!currentUser?.username) {
      setInvoices([]);
      setIsLoadingInvoices(false);
      return;
    }

    setIsLoadingInvoices(true);
    const username = currentUser.username;
    invoiceApi
      .getAll(username)
      .then((data) => {
        if (Array.isArray(data)) {
          const cleaned = data.map((inv) => ({
            ...inv,
            status: inv.status === "Sent" ? "Due" : inv.status || "Due",
          }));
          setInvoices(cleaned);
        }
      })
      .catch((err) => {
        console.error("Database fetch error:", err);
      })
      .finally(() => {
        setIsLoadingInvoices(false);
      });
  }, [currentUser?.username]);

  // Sidebar collapse toggle state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  // Pops up top-right toast alerts with shake animation
  const notify = (message, type = "success") =>
    setToast({ message, type, shakeKey: Date.now() });

  // On login success handler
  const handleLoginSuccess = (user) => {
    persistCurrentUser(user);
    setCurrentUser(user);
    notify(`Signed in as @${user.username}`);
  };

  // Sign out handler
  const handleLogout = () => {
    clearCurrentUser();
    setCurrentUser(null);
    setInvoices([]);
    setSelected([]);
    notify("Signed out successfully");
  };

  // User profile update handler
  const handleUserUpdate = (updatedUser) => {
    persistCurrentUser(updatedUser);
    setCurrentUser(updatedUser);
  };

  // Account deleted handler
  const handleAccountDeleted = () => {
    clearCurrentUser();
    setCurrentUser(null);
    setInvoices([]);
    setSelected([]);
    notify("Account and all associated invoice data permanently deleted");
  };

  // Clear all invoices handler
  const handleClearInvoices = async () => {
    if (!currentUser?.username) return;
    try {
      const ids = invoices.map((i) => i.id);
      for (const id of ids) {
        await invoiceApi.delete(id, currentUser.username);
      }
      setInvoices([]);
      setSelected([]);
      notify("All invoices cleared from database");
    } catch (err) {
      notify("Error clearing invoices from database", "error");
    }
  };

  // Stores target IDs and opens the delete confirmation popup
  const confirmDelete = (ids) => {
    setDeleteIds(ids);
    setConfirmOpen(true);
  };

  // Deletes invoices from MongoDB via Express REST API
  const deleteInvoices = async () => {
    if (!currentUser?.username) return;

    try {
      for (const id of deleteIds) {
        await invoiceApi.delete(id, currentUser.username);
      }

      setInvoices((current) =>
        current.filter((invoice) => !deleteIds.includes(invoice.id))
      );
      setSelected((prev) => prev.filter((id) => !deleteIds.includes(id)));
      setDeleteIds([]);
      setConfirmOpen(false);
      notify("Deleted successfully");
    } catch (err) {
      notify(err?.message || "Failed to delete invoice(s) from database", "error");
      console.error(err);
    }
  };

  // Toggles invoice status (Paid / Due) and updates in MongoDB
  const updateStatus = async (id, newStatus) => {
    if (!currentUser?.username) return;
    const previousInvoice = invoices.find((inv) => inv.id === id);
    const previousStatus = previousInvoice?.status;
    const updatedInvoice = { ...previousInvoice, status: newStatus };

    try {
      await invoiceApi.update(id, updatedInvoice);

      setInvoices((current) =>
        current.map((inv) => (inv.id === id ? updatedInvoice : inv))
      );

      const isPaidToDue =
        String(previousStatus).toLowerCase() === "paid" &&
        String(newStatus).toLowerCase() === "due";

      notify(`Status changed to ${newStatus}`, isPaidToDue ? "error" : "success");
    } catch (err) {
      notify("Failed to update status in database", "error");
      console.error(err);
    }
  };

  // If not signed in, show the Auth page directly
  if (!currentUser) {
    return (
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="/auth"
            element={<Auth onLoginSuccess={handleLoginSuccess} />}
          />
          <Route path="*" element={<Navigate to="/auth" replace />} />
        </Routes>
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Sidebar
          currentUser={currentUser}
          onLogout={handleLogout}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />
        <main className="content">
          <AppRoutes
            invoices={invoices}
            setInvoices={setInvoices}
            isLoadingInvoices={isLoadingInvoices}
            currentUser={currentUser}
            selected={selected}
            setSelected={setSelected}
            notify={notify}
            confirmDelete={confirmDelete}
            updateStatus={updateStatus}
            handleLogout={handleLogout}
            handleUserUpdate={handleUserUpdate}
            handleAccountDeleted={handleAccountDeleted}
            handleClearInvoices={handleClearInvoices}
          />
        </main>
        <ConfirmDialog
          open={confirmOpen}
          count={deleteIds.length}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={deleteInvoices}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </BrowserRouter>
  );
}
