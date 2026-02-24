import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/api/v1/auth/login', { email, password }),
  register: (data) => api.post('/api/v1/auth/register', data),
  me: () => api.get('/api/v1/auth/me'),
  logout: () => api.post('/api/v1/auth/logout'),
};

// Apartments API
export const apartmentsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/associations/${associationId}/apartments`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/associations/${associationId}/apartments/${id}`),
  create: (associationId, data) => api.post(`/api/v1/associations/${associationId}/apartments`, data),
  update: (associationId, id, data) => api.put(`/api/v1/associations/${associationId}/apartments/${id}`, data),
  delete: (associationId, id) => api.delete(`/api/v1/associations/${associationId}/apartments/${id}`),
};

// Expense Lists API
export const expenseListsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/expense-lists/${associationId}`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/expense-lists/${associationId}/${id}`),
  create: (associationId, data) => api.post(`/api/v1/expense-lists/${associationId}`, data),
  update: (associationId, id, data) => api.put(`/api/v1/expense-lists/${associationId}/${id}`, data),
  publish: (associationId, id) => api.post(`/api/v1/expense-lists/${associationId}/${id}/publish`),
};

// Payments API
export const paymentsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/payments/${associationId}`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/payments/${associationId}/${id}`),
  recordManual: (associationId, data) => api.post(`/api/v1/payments/${associationId}/manual`, data),
};

// Announcements API
export const announcementsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/announcements/${associationId}`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/announcements/${associationId}/${id}`),
  create: (associationId, data) => api.post(`/api/v1/announcements/${associationId}`, data),
  update: (associationId, id, data) => api.put(`/api/v1/announcements/${associationId}/${id}`, data),
  delete: (associationId, id) => api.delete(`/api/v1/announcements/${associationId}/${id}`),
};

// Maintenance API
export const maintenanceAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/maintenance/${associationId}`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/maintenance/${associationId}/${id}`),
  create: (associationId, data) => api.post(`/api/v1/maintenance/${associationId}`, data),
  update: (associationId, id, data) => api.put(`/api/v1/maintenance/${associationId}/${id}`, data),
};

// Meetings API
export const meetingsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/meetings/${associationId}`, { params }),
  getOne: (associationId, id) => api.get(`/api/v1/meetings/${associationId}/${id}`),
  create: (associationId, data) => api.post(`/api/v1/meetings/${associationId}`, data),
};

// Documents API
export const documentsAPI = {
  getAll: (associationId, params) => api.get(`/api/v1/documents/${associationId}`, { params }),
  upload: (associationId, formData) => api.post(`/api/v1/documents/${associationId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (associationId, id) => api.delete(`/api/v1/documents/${associationId}/${id}`),
};

// Users API
export const usersAPI = {
  getAll: (params) => api.get('/api/v1/users', { params }),
  getOne: (id) => api.get(`/api/v1/users/${id}`),
  update: (id, data) => api.put(`/api/v1/users/${id}`, data),
};

// Reports API
export const reportsAPI = {
  getFinancialSummary: (associationId) => api.get(`/api/v1/reports/${associationId}/financial-summary`),
  getPaymentStats: (associationId) => api.get(`/api/v1/reports/${associationId}/payment-stats`),
};
