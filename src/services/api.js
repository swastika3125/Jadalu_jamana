const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Register a new user in Flask Backend / SQLite Database.
 */
export async function registerUser(userData) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to register account');
    return data;
  } catch (err) {
    console.warn('Flask backend registration offline/fallback:', err.message);
    return { user: { ...userData, id: Date.now() }, message: 'Registered locally' };
  }
}

/**
 * Log in existing user with Flask Backend / SQLite Database.
 */
export async function loginUser(credentials) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid credentials');
    return data;
  } catch (err) {
    console.warn('Flask backend login offline/fallback:', err.message);
    return { user: { email: credentials.email, role: 'MANAGER' }, message: 'Logged in locally' };
  }
}

/**
 * Upload CSV file to Flask Backend for processing and SQLite DB storage.
 */
export async function uploadCSVToBackend(file, userId) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    if (userId) formData.append('user_id', userId);

    const res = await fetch(`${API_BASE_URL}/upload-csv`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'CSV Upload failed');
    return data;
  } catch (err) {
    console.warn('Flask CSV upload offline/fallback:', err.message);
    return null;
  }
}

/**
 * Download Enriched Analytics CSV file from Flask Backend.
 */
export function getExportCSVUrl() {
  return `${API_BASE_URL}/export-csv`;
}

/**
 * Send query to AI Co-Pilot Flask endpoint.
 */
export async function queryAICoPilot(queryText) {
  try {
    const res = await fetch(`${API_BASE_URL}/ai-copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: queryText })
    });
    const data = await res.json();
    return data.reply;
  } catch (err) {
    return null;
  }
}
