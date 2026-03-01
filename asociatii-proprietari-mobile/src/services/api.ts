import axios, { AxiosInstance, AxiosResponse } from 'axios';

// API Base URL - Update for production
const API_BASE_URL = 'http://localhost:3000/api/v1';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.token = null;
          // Handle token expiration - navigate to login
        }
        return Promise.reject(error);
      }
    );
  }

  // Set authentication token
  setToken(token: string) {
    this.token = token;
  }

  // Clear authentication token
  clearToken() {
    this.token = null;
  }

  // =======================
  // AUTH
  // =======================

  async login(email: string, password: string): Promise<any> {
    const response = await this.api.post('/auth/login', { email, password });
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }): Promise<any> {
    return (await this.api.post('/auth/register', data)).data;
  }

  async forgotPassword(email: string): Promise<any> {
    return (await this.api.post('/auth/forgot-password', { email })).data;
  }

  async resetPassword(token: string, password: string): Promise<any> {
    return (await this.api.post('/auth/reset-password', { token, password })).data;
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } finally {
      this.clearToken();
    }
  }

  // =======================
  // ASSOCIATIONS
  // =======================

  async getAssociations(): Promise<any> {
    return (await this.api.get('/associations')).data;
  }

  async getAssociation(id: string): Promise<any> {
    return (await this.api.get(`/associations/${id}`)).data;
  }

  // =======================
  // APARTMENTS
  // =======================

  async getApartments(associationId: string): Promise<any> {
    return (await this.api.get(`/associations/${associationId}/apartments`)).data;
  }

  async getApartment(id: string): Promise<any> {
    return (await this.api.get(`/apartments/${id}`)).data;
  }

  // =======================
  // ANNOUNCEMENTS
  // =======================

  async getAnnouncements(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/announcements/${associationId}`, { params })).data;
  }

  async getAnnouncement(associationId: string, id: string): Promise<any> {
    return (await this.api.get(`/announcements/${associationId}/${id}`)).data;
  }

  async createAnnouncement(associationId: string, data: any): Promise<any> {
    return (await this.api.post(`/announcements/${associationId}`, data)).data;
  }

  async updateAnnouncement(associationId: string, id: string, data: any): Promise<any> {
    return (await this.api.put(`/announcements/${associationId}/${id}`, data)).data;
  }

  async publishAnnouncement(associationId: string, id: string): Promise<any> {
    return (await this.api.post(`/announcements/${associationId}/${id}/publish`)).data;
  }

  async deleteAnnouncement(associationId: string, id: string): Promise<any> {
    return (await this.api.delete(`/announcements/${associationId}/${id}`)).data;
  }

  // =======================
  // PAYMENTS
  // =======================

  async getPayments(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/payments/${associationId}`, { params })).data;
  }

  async getPayment(associationId: string, id: string): Promise<any> {
    return (await this.api.get(`/payments/${associationId}/${id}`)).data;
  }

  async createPayment(associationId: string, data: any): Promise<any> {
    return (await this.api.post(`/payments/${associationId}/manual`, data)).data;
  }

  async updatePayment(associationId: string, id: string, data: any): Promise<any> {
    return (await this.api.put(`/payments/${associationId}/${id}`, data)).data;
  }

  async updatePaymentStatus(associationId: string, id: string, status: string): Promise<any> {
    return (await this.api.patch(`/payments/${associationId}/${id}/status`, { status })).data;
  }

  // =======================
  // MAINTENANCE
  // =======================

  async getMaintenanceRequests(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/maintenance/${associationId}`, { params })).data;
  }

  async getMaintenanceRequest(associationId: string, id: string): Promise<any> {
    return (await this.api.get(`/maintenance/${associationId}/${id}`)).data;
  }

  async createMaintenanceRequest(associationId: string, data: any): Promise<any> {
    return (await this.api.post(`/maintenance/${associationId}`, data)).data;
  }

  async updateMaintenanceRequest(associationId: string, id: string, data: any): Promise<any> {
    return (await this.api.put(`/maintenance/${associationId}/${id}`, data)).data;
  }

  async resolveMaintenanceRequest(associationId: string, id: string, data: any): Promise<any> {
    return (await this.api.post(`/maintenance/${associationId}/${id}/resolve`, data)).data;
  }

  async confirmMaintenanceRequest(associationId: string, id: string): Promise<any> {
    return (await this.api.post(`/maintenance/${associationId}/${id}/confirm`)).data;
  }

  // =======================
  // MEETINGS
  // =======================

  async getMeetings(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/meetings/${associationId}`, { params })).data;
  }

  async getMeeting(associationId: string, id: string): Promise<any> {
    return (await this.api.get(`/meetings/${associationId}/${id}`)).data;
  }

  async createMeeting(associationId: string, data: any): Promise<any> {
    return (await this.api.post(`/meetings/${associationId}`, data)).data;
  }

  // =======================
  // DOCUMENTS
  // =======================

  async getDocuments(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/documents/${associationId}`, { params })).data;
  }

  async getDocument(associationId: string, id: string): Promise<any> {
    return (await this.api.get(`/documents/${associationId}/${id}`)).data;
  }

  async uploadDocument(associationId: string, formData: FormData): Promise<any> {
    return (await this.api.post(`/documents/${associationId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data;
  }

  // =======================
  // USERS
  // =======================

  async getProfile(): Promise<any> {
    return (await this.api.get('/users/profile')).data;
  }

  async updateProfile(data: any): Promise<any> {
    return (await this.api.patch('/users/profile', data)).data;
  }

  async uploadAvatar(formData: FormData): Promise<any> {
    return (await this.api.patch('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data;
  }

  // =======================
  // REPORTS
  // =======================

  async getFinancialReport(associationId: string, params?: any): Promise<any> {
    return (await this.api.get(`/reports/${associationId}/financial`, { params })).data;
  }

  async getDebtReport(associationId: string): Promise<any> {
    return (await this.api.get(`/reports/${associationId}/debts`)).data;
  }

  // =======================
  // UTILITY PAYMENTS
  // =======================

  async getUtilityPayments(params?: any): Promise<any> {
    return (await this.api.get('/utility-payments', { params })).data;
  }

  async getUtilityPayment(id: string): Promise<any> {
    return (await this.api.get(`/utility-payments/${id}`)).data;
  }

  async createUtilityPayment(data: any): Promise<any> {
    return (await this.api.post('/utility-payments', data)).data;
  }

  async updateUtilityPayment(id: string, data: any): Promise<any> {
    return (await this.api.put(`/utility-payments/${id}`, data)).data;
  }

  async payUtilityPayment(id: string, data: any): Promise<any> {
    return (await this.api.patch(`/utility-payments/${id}/pay`, data)).data;
  }
}

export default new ApiService();
