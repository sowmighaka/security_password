const API_URL = 'http://localhost:5000/api/v1';

// Decode JWT payload without verifying (just to read expiry)
const getTokenExpiry = (token: string): number | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp ?? null; // Unix timestamp in seconds
  } catch {
    return null;
  }
};

// Returns true if the token exists AND is not expired
export const isTokenValid = (): boolean => {
  const token = localStorage.getItem('token') ?? sessionStorage.getItem('token');
  if (!token) return false;
  const exp = getTokenExpiry(token);
  if (!exp) return false;
  return Date.now() / 1000 < exp; // Compare in seconds
};

// Get the stored token from whichever storage it's in
export const getToken = (): string | null =>
  localStorage.getItem('token') ?? sessionStorage.getItem('token');

// Clear token from both storages
export const clearAuth = (): void => {
  localStorage.removeItem('token');
  localStorage.removeItem('userEmail');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('userEmail');
};

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If the server says the token is invalid/expired, wipe it and reload to login
  if (response.status === 401 || response.status === 403) {
    clearAuth();
    window.location.href = '/login';
    throw new Error('Session expired. Please log in again.');
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API Request failed');
  }

  return response.json();
};
