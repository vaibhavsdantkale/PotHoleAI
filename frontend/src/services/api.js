import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('potholeai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('potholeai_token');
        localStorage.removeItem('potholeai_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
};

export const reportsAPI = {
  getPublicReports: (params) => api.get('/public/reports', { params }),
  getPublicStats: () => api.get('/public/stats'),
  getPublicReportById: (id) => api.get(`/public/reports/${id}`),
  analyzeImage: (formData) =>
    api.post('/reports/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45000,
    }),
  createReport: (formData) =>
    api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45000,
    }),
  getMyReports: (params) => api.get('/reports/my', { params }),
  getReportById: (id) => api.get(`/reports/${id}`),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/stats'),
  getAnalytics: () => api.get('/admin/analytics'),
  getAllReports: (params) => api.get('/admin/reports', { params }),
  getReportById: (id) => api.get(`/admin/reports/${id}`),
  updateReportStatus: (id, data) => api.patch(`/admin/reports/${id}/status`, data),
  addRemark: (id, data) => api.post(`/admin/reports/${id}/remarks`, data),
};

export default api;
