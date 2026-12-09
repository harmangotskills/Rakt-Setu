/**
 * RAKT-SETU UNIFIED REST API CLIENT (REACT FOUNDATION)
 * Direct adaptation of public/js/api.js preserving:
 * - credentials: "include" (HttpOnly JWT cookie transmission)
 * - X-Requested-With: "XMLHttpRequest" (CSRF protection header)
 * - Automatic JSON Content-Type except for FormData (Multer uploads)
 * - Same-origin "/api" default for Vite dev proxy and Vercel production
 */

import { purgeLegacyStorage } from '../utils/storage';

export const getApiBaseUrl = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.RAKTSETU_API_URL) {
    return String(window.RAKTSETU_API_URL).replace(/\/+$/, '');
  }
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

// Ephemeral in-memory token cache only; browser auth relies strictly on HttpOnly cookies
let _inMemoryAuthToken = null;
let _unauthorizedHandler = null;

const ApiClient = {
  getBaseUrl() {
    return API_BASE_URL;
  },

  setUnauthorizedHandler(handler) {
    _unauthorizedHandler = typeof handler === 'function' ? handler : null;
  },

  getToken() {
    return _inMemoryAuthToken;
  },

  setToken(token) {
    _inMemoryAuthToken = token || null;
  },

  clearToken() {
    _inMemoryAuthToken = null;
    purgeLegacyStorage();
  },

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = { ...(options.headers || {}) };
    headers['X-Requested-With'] = 'XMLHttpRequest';

    const token = this.getToken();
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Do NOT set Content-Type if body is FormData (browser sets multipart boundary)
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const config = {
      credentials: 'include',
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const isJson = (response.headers.get('content-type') || '').includes('application/json');
      const data = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        if (response.status === 401) {
          this.clearToken();
          if (_unauthorizedHandler && endpoint !== '/auth/me') {
            _unauthorizedHandler();
          }
        }
        const errorMsg =
          data && typeof data === 'object' && data.message
            ? data.message
            : `HTTP ${response.status}: ${response.statusText}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      throw err;
    }
  },

  /* --- System Health --- */
  health: {
    async check() {
      return await ApiClient.request('/health', { method: 'GET' });
    }
  },

  /* --- Authentication Endpoints --- */
  auth: {
    async register(details) {
      return await ApiClient.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(details)
      });
    },

    async login(email, password, expectedRole) {
      return await ApiClient.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, expectedRole })
      });
    },

    async getMe() {
      return await ApiClient.request('/auth/me', { method: 'GET' });
    },

    async logout() {
      try {
        await ApiClient.request('/auth/logout', { method: 'POST' });
      } finally {
        ApiClient.clearToken();
      }
    }
  },

  /* --- Donor Endpoints --- */
  donor: {
    async getProfile() {
      return await ApiClient.request('/donors/profile', { method: 'GET' });
    },

    async updateProfile(details) {
      return await ApiClient.request('/donors/profile', {
        method: 'PUT',
        body: JSON.stringify(details)
      });
    },

    async getHistory() {
      return await ApiClient.request('/donors/history', { method: 'GET' });
    },

    async getAppointments() {
      return await ApiClient.request('/donors/appointments', { method: 'GET' });
    },

    async bookAppointment(data) {
      return await ApiClient.request('/donors/appointments', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },

    async cancelAppointment(appointmentId) {
      return await ApiClient.request(`/donors/appointments/${appointmentId}/cancel`, {
        method: 'PUT'
      });
    },

    async uploadPhoto(file) {
      const formData = new FormData();
      formData.append('photo', file);
      return await ApiClient.request('/donors/profile/photo', {
        method: 'POST',
        body: formData
      });
    },

    async uploadDocument(file, documentType = 'DONOR_ID', description = '') {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);
      formData.append('description', description);
      return await ApiClient.request('/donors/documents', {
        method: 'POST',
        body: formData
      });
    },

    async getDocuments() {
      return await ApiClient.request('/donors/documents', { method: 'GET' });
    },

    async deleteDocument(docId) {
      return await ApiClient.request(`/donors/documents/${docId}`, { method: 'DELETE' });
    }
  },

  /* --- Inventory Endpoints --- */
  inventory: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return await ApiClient.request(query ? `/inventory?${query}` : '/inventory', { method: 'GET' });
    },

    async addUnit(unitData) {
      return await ApiClient.request('/inventory', {
        method: 'POST',
        body: JSON.stringify(unitData)
      });
    },

    async updateUnit(id, updateData) {
      return await ApiClient.request(`/inventory/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });
    },

    async deleteUnit(id) {
      return await ApiClient.request(`/inventory/${id}`, { method: 'DELETE' });
    },

    async reserveUnit(id, requestId) {
      return await ApiClient.request(`/inventory/${id}/reserve`, {
        method: 'POST',
        body: JSON.stringify({ requestId })
      });
    }
  },

  /* --- Requests Endpoints --- */
  requests: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return await ApiClient.request(query ? `/requests?${query}` : '/requests', { method: 'GET' });
    },

    async create(requestData) {
      return await ApiClient.request('/requests', {
        method: 'POST',
        body: JSON.stringify(requestData)
      });
    },

    async match(requestId) {
      return await ApiClient.request(`/requests/${requestId}/match`, { method: 'GET' });
    },

    async updateStatus(requestId, status, note, courier) {
      return await ApiClient.request(`/requests/${requestId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, note, courier })
      });
    }
  },

  /* --- Hospital / Blood Bank Facilities --- */
  hospitals: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return await ApiClient.request(query ? `/hospitals?${query}` : '/hospitals', { method: 'GET' });
    },

    async getById(id) {
      return await ApiClient.request(`/hospitals/${id}`, { method: 'GET' });
    },

    async updateProfile(id, details) {
      return await ApiClient.request(`/hospitals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(details)
      });
    },

    async getEmergencyStock() {
      return await ApiClient.request('/hospitals/network/emergency', { method: 'GET' });
    },

    async uploadDocument(file, documentType = 'FACILITY_LICENSE', description = '') {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);
      formData.append('description', description);
      return await ApiClient.request('/hospitals/documents', {
        method: 'POST',
        body: formData
      });
    },

    async getDocuments() {
      return await ApiClient.request('/hospitals/documents', { method: 'GET' });
    },

    async deleteDocument(docId) {
      return await ApiClient.request(`/hospitals/documents/${docId}`, { method: 'DELETE' });
    }
  },

  /* --- Universal Document Management --- */
  documents: {
    async upload(file, documentType = 'FACILITY_LICENSE', description = '') {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);
      formData.append('description', description);
      return await ApiClient.request('/documents', {
        method: 'POST',
        body: formData
      });
    },

    async getMyDocuments() {
      return await ApiClient.request('/documents', { method: 'GET' });
    },

    async delete(docId) {
      return await ApiClient.request(`/documents/${docId}`, { method: 'DELETE' });
    },

    async uploadPhoto(file) {
      const formData = new FormData();
      formData.append('photo', file);
      return await ApiClient.request('/documents/photo', {
        method: 'POST',
        body: formData
      });
    }
  },

  /* --- Blood Bank Portal Facility Management --- */
  bloodBank: {
    async uploadDocument(file, documentType = 'FACILITY_LICENSE', description = '') {
      return await ApiClient.documents.upload(file, documentType, description);
    },

    async getDocuments() {
      return await ApiClient.documents.getMyDocuments();
    },

    async deleteDocument(docId) {
      return await ApiClient.documents.delete(docId);
    }
  },

  /* --- Donors Directory (Hospital & Blood Bank Access) --- */
  donors: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return await ApiClient.request(query ? `/donors?${query}` : '/donors', { method: 'GET' });
    },

    async getById(id) {
      return await ApiClient.request(`/donors/${id}`, { method: 'GET' });
    }
  }
};

export const authService = ApiClient.auth;
export const donorService = ApiClient.donor;
export const inventoryService = ApiClient.inventory;
export const requestService = ApiClient.requests;
export const hospitalService = ApiClient.hospitals;
export const documentService = ApiClient.documents;
export const bloodBankService = ApiClient.bloodBank;
export const donorDirectoryService = ApiClient.donors;
export const healthService = ApiClient.health;

export default ApiClient;
