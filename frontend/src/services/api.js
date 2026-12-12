import axios from 'axios';

export const API_BASE_URL = 'http://localhost:8080/api';

const TOKEN_KEY = 'itdesk_token';
const USER_KEY = 'itdesk_user';

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (
      error.response?.status === 401 &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/register')
    ) {
      clearAuthSession();
      if (onUnauthorizedHandler) {
        onUnauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'An unexpected error occurred') {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Cannot connect to IT DESK backend at http://localhost:8080/api. Make sure the Rust server is running.';
  }
  return error.message || fallback;
}

export async function checkHealth() {
  const response = await apiClient.get('/health');
  return response.data;
}

// Auth API
export async function loginUser(email, password) {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data;
}

export async function registerUser(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

export async function getItStaff() {
  const response = await apiClient.get('/users/it-staff');
  return response.data;
}

// Tickets API
export async function getTickets() {
  const response = await apiClient.get('/tickets');
  return response.data;
}

export async function getTicketById(id) {
  const response = await apiClient.get(`/tickets/${id}`);
  return response.data;
}

export async function createTicket(payload) {
  const response = await apiClient.post('/tickets', payload);
  return response.data;
}

export async function updateTicket(id, payload) {
  const response = await apiClient.put(`/tickets/${id}`, payload);
  return response.data;
}

export async function deleteTicket(id) {
  const response = await apiClient.delete(`/tickets/${id}`);
  return response.data;
}

// Assets API (IT_ADMIN only)
export async function getAssets() {
  const response = await apiClient.get('/assets');
  return response.data;
}

export async function createAsset(payload) {
  const response = await apiClient.post('/assets', payload);
  return response.data;
}

export async function updateAsset(id, payload) {
  const response = await apiClient.put(`/assets/${id}`, payload);
  return response.data;
}

export async function deleteAsset(id) {
  const response = await apiClient.delete(`/assets/${id}`);
  return response.data;
}

export default apiClient;
