import axios, { type InternalAxiosRequestConfig, AxiosError } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let failQueue: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown) => {
  failQueue.forEach((p) => (error ? p.reject(error) : p.resolve(null)));
  failQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const original = err.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (err.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failQueue.push({ resolve, reject });
        }).then(() => api(original));
      }

      original._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh');
        processQueue(null);
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr);
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data: unknown) => api.post('/auth/register', data),
  login: (data: unknown) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  changePassword: (data: unknown) => api.post('/auth/change-password', data),
  forgotPassword: (data: unknown) => api.post('/auth/forgot-password', data),
};

// Patient
export const patientApi = {
  getProfile: () => api.get('/patients/profile'),
  updateProfile: (data: unknown) => api.put('/patients/profile', data),
  getBookings: (params?: unknown) => api.get('/patients/bookings', { params }),
  getPrescriptions: () => api.get('/patients/prescriptions'),
  getReminders: () => api.get('/patients/reminders'),
  createReminder: (data: unknown) => api.post('/patients/reminders', data),
  updateReminder: (id: string, data: unknown) => api.put(`/patients/reminders/${id}`, data),
  deleteReminder: (id: string) => api.delete(`/patients/reminders/${id}`),
};

// Doctors
export const doctorApi = {
  getDoctors: (params?: unknown) => api.get('/doctors', { params }),
  getDoctorById: (id: string) => api.get(`/doctors/${id}`),
  getDoctorAvailability: (id: string, date?: string) => api.get(`/doctors/${id}/availability`, { params: { date } }),
  getMyProfile: () => api.get('/doctors/me/profile'),
  updateMyProfile: (data: unknown) => api.put('/doctors/me/profile', data),
  getMyBookings: (params?: unknown) => api.get('/doctors/me/bookings', { params }),
  updateBookingStatus: (id: string, data: unknown) => api.put(`/doctors/me/bookings/${id}`, data),
  getMyPatients: () => api.get('/doctors/me/patients'),
  getPatientHistory: (patientId: string) => api.get(`/doctors/me/patients/${patientId}/history`),
  createNote: (data: unknown) => api.post('/doctors/me/notes', data),
  updateNote: (id: string, data: unknown) => api.put(`/doctors/me/notes/${id}`, data),
  getMyPrescriptions: () => api.get('/doctors/me/prescriptions'),
  createPrescription: (data: unknown) => api.post('/doctors/me/prescriptions', data),
  getMyEarnings: () => api.get('/doctors/me/earnings'),
  updateAvailability: (data: unknown) => api.put('/doctors/me/availability', data),
};

// Bookings
export const bookingApi = {
  createBooking: (data: unknown) => api.post('/bookings', data),
  getBooking: (id: string) => api.get(`/bookings/${id}`),
  cancelBooking: (id: string) => api.patch(`/bookings/${id}/cancel`),
};

// Blog
export const blogApi = {
  getArticles: (params?: unknown) => api.get('/blog/articles', { params }),
  getArticle: (slug: string) => api.get(`/blog/articles/${slug}`),
  createArticle: (data: unknown) => api.post('/blog/articles', data),
  updateArticle: (id: string, data: unknown) => api.put(`/blog/articles/${id}`, data),
  deleteArticle: (id: string) => api.delete(`/blog/articles/${id}`),
  getMyArticles: () => api.get('/blog/my-articles'),
};

// Store
export const storeApi = {
  getProducts: (params?: unknown) => api.get('/store/products', { params }),
  getProduct: (id: string) => api.get(`/store/products/${id}`),
  getMyOrders: () => api.get('/store/orders'),
  createOrder: (data: unknown) => api.post('/store/orders', data),
};

// Admin
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getDoctors: (params?: unknown) => api.get('/admin/doctors', { params }),
  createDoctor: (data: unknown) => api.post('/admin/doctors', data),
  updateDoctor: (id: string, data: unknown) => api.put(`/admin/doctors/${id}`, data),
  verifyDoctor: (id: string) => api.patch(`/admin/doctors/${id}/verify`),
  suspendDoctor: (id: string, suspend: boolean) => api.patch(`/admin/doctors/${id}/suspend`, { suspend }),
  getPatients: (params?: unknown) => api.get('/admin/patients', { params }),
  suspendPatient: (id: string, suspend: boolean) => api.patch(`/admin/patients/${id}/suspend`, { suspend }),
  getBookings: (params?: unknown) => api.get('/admin/bookings', { params }),
  refundBooking: (id: string) => api.patch(`/admin/bookings/${id}/refund`),
  getProducts: () => api.get('/admin/store/products'),
  createProduct: (data: unknown) => api.post('/admin/store/products', data),
  updateProduct: (id: string, data: unknown) => api.put(`/admin/store/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/store/products/${id}`),
  getOrders: (params?: unknown) => api.get('/admin/store/orders', { params }),
  updateOrderStatus: (id: string, status: string) => api.patch(`/admin/store/orders/${id}`, { status }),
  getSubscriptionPlans: () => api.get('/admin/subscriptions/plans'),
  createSubscriptionPlan: (data: unknown) => api.post('/admin/subscriptions/plans', data),
  updateSubscriptionPlan: (id: string, data: unknown) => api.put(`/admin/subscriptions/plans/${id}`, data),
  getArticles: (params?: unknown) => api.get('/admin/blog/articles', { params }),
  publishArticle: (id: string, publish: boolean) => api.patch(`/admin/blog/articles/${id}/publish`, { publish }),
  getEarnings: () => api.get('/admin/earnings'),
};
