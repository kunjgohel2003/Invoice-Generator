import { authApi } from "../api";

export const AUTH_TOKEN_KEY = "invoice_app_jwt_token";
export const CURRENT_USER_KEY = "invoice_app_current_user";

// Pre-defined security hint questions for account recovery
export const SECURITY_HINT_QUESTIONS = [
  "Who is your favorite school friend?",
  "What is your birthday? (e.g. 15 August or DD/MM)",
  "What was the name of your first school?",
  "What is the name of your favorite childhood pet?",
  "In what city were you born?",
];

/**
 * Validates password against the 5 security requirements:
 * 1. At least 8 characters
 * 2. Numbers combination (at least 1 digit)
 * 3. Minimum 1 special character
 * 4. Minimum 1 uppercase letter
 * 5. Minimum 1 lowercase letter
 */
export function getPasswordValidationState(password = "") {
  const str = String(password || "");
  return {
    minLength: str.length >= 8,
    hasNumber: /\d/.test(str),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(str),
    hasCapital: /[A-Z]/.test(str),
    hasLower: /[a-z]/.test(str),
  };
}

export function isPasswordValid(password = "") {
  const state = getPasswordValidationState(password);
  return (
    state.minLength &&
    state.hasNumber &&
    state.hasSpecial &&
    state.hasCapital &&
    state.hasLower
  );
}

/**
 * Reads JWT token from storage
 */
export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch (_) {
    return "";
  }
}

/**
 * Saves JWT token to storage
 */
export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch (_) {}
}

/**
 * Helper to get authorization headers for API requests
 */
export function getAuthHeaders() {
  const token = getAuthToken();
  const currentUser = getCurrentUser();
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (currentUser?.username) {
    headers["x-user-username"] = currentUser.username;
  }
  return headers;
}

/**
 * Reads the active logged in user from localStorage
 */
export function getCurrentUser() {
  try {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.username) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Failed to read current user:", e);
  }
  return null;
}

/**
 * Persists the active logged in user session (username & optional metadata)
 */
export function setCurrentUser(user) {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (e) {
    console.error("Failed to update current user:", e);
  }
}

/**
 * Clears active user session and auth token
 */
export function clearCurrentUser() {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch (e) {
    console.error("Failed to clear user:", e);
  }
}

/**
 * Updates a user's username and/or password via Express REST API
 */
export async function updateUserProfile({
  oldUsername,
  newUsername,
  currentPassword,
  newPassword,
}) {
  try {
    const data = await authApi.updateProfile({
      oldUsername,
      newUsername,
      currentPassword,
      newPassword,
    });

    if (data.token) {
      setAuthToken(data.token);
    }
    if (data.user) {
      setCurrentUser(data.user);
    }

    return { success: true, user: data.user };
  } catch (err) {
    return { success: false, error: err.message || "Failed to update profile" };
  }
}

/**
 * Resets a forgotten password using security hint via Express REST API
 */
export async function resetPasswordWithHint({ username, hintAnswer, newPassword }) {
  try {
    const data = await authApi.resetPassword({ username, hintAnswer, newPassword });
    return { success: true, message: data.message || "Password updated successfully" };
  } catch (err) {
    return { success: false, error: err.message || "Failed to reset password" };
  }
}

/**
 * Permanently deletes a user account and all data via Express REST API
 */
export async function deleteUserAccountPermanently(username) {
  if (!username) return;

  try {
    await authApi.deleteAccount(username);
  } catch (err) {
    console.error("Error deleting user account:", err);
  } finally {
    clearCurrentUser();
  }
}
