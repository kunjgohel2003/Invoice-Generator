import { getAuthHeaders, setAuthToken, setCurrentUser, clearCurrentUser } from "../utils/auth";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

/**
 * Invoices API Service
 */
export const invoiceApi = {
  async getAll(username) {
    const res = await fetch(`${API_BASE}/api/invoices?user=${encodeURIComponent(username)}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Failed to load invoices from database");
    return res.json();
  },

  async create(invoiceData) {
    const res = await fetch(`${API_BASE}/api/invoices`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(invoiceData),
    });
    if (!res.ok) throw new Error("Failed to persist invoice to database");
    return res.json();
  },

  async update(id, invoiceData) {
    const res = await fetch(`${API_BASE}/api/invoices/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(invoiceData),
    });
    if (!res.ok) throw new Error("Failed to update invoice in database");
    return res.json();
  },

  async delete(id, username) {
    const query = username ? `?user=${encodeURIComponent(username)}` : "";
    const res = await fetch(`${API_BASE}/api/invoices/${encodeURIComponent(id)}${query}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || `Failed to delete invoice ${id}`);
    }
    return res.json();
  },
};

/**
 * Auth & User API Service
 */
export const authApi = {
  async register(credentials) {
    const res = await fetch(`${API_BASE}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data;
  },

  async login(credentials) {
    const res = await fetch(`${API_BASE}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.error || "Login failed");
      err.data = data;
      throw err;
    }
    return data;
  },

  async getHint(username) {
    const res = await fetch(`${API_BASE}/api/users/hint?username=${encodeURIComponent(username)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Hint not found");
    return data;
  },

  async resetPassword({ username, hintAnswer, newPassword }) {
    const res = await fetch(`${API_BASE}/api/users/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, hintAnswer, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Reset password failed");
    return data;
  },

  async updateProfile({ oldUsername, newUsername, currentPassword, newPassword }) {
    const res = await fetch(`${API_BASE}/api/users/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        currentUsername: oldUsername,
        newUsername,
        currentPassword,
        newPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Profile update failed");
    return data;
  },

  async deleteAccount(username) {
    const res = await fetch(`${API_BASE}/api/users/account`, {
      method: "DELETE",
      headers: getAuthHeaders(),
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to delete account");
    return data;
  },
};
