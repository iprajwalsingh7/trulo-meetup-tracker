import axios from 'axios';
import { User, Meetup, CreateMeetupData } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (userData: {
    username: string;
    email: string;
    password: string;
    displayName: string;
  }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  searchUsers: async (query: string) => {
    const response = await api.get(`/auth/users/search?query=${encodeURIComponent(query)}`);
    return response.data;
  },
};

// Meetups API
export const meetupsAPI = {
  create: async (meetupData: CreateMeetupData) => {
    const response = await api.post('/meetups', meetupData);
    return response.data;
  },

  getAll: async (status?: string) => {
    const response = await api.get(`/meetups${status ? `?status=${status}` : ''}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/meetups/${id}`);
    return response.data;
  },

  joinByInviteCode: async (inviteCode: string) => {
    const response = await api.post(`/meetups/join/${inviteCode}`);
    return response.data;
  },

  inviteUsers: async (meetupId: string, userIds: string[]) => {
    const response = await api.post(`/meetups/${meetupId}/invite`, { userIds });
    return response.data;
  },

  updateStatus: async (meetupId: string, status: string) => {
    const response = await api.patch(`/meetups/${meetupId}/status`, { status });
    return response.data;
  },

  leave: async (meetupId: string) => {
    const response = await api.delete(`/meetups/${meetupId}/leave`);
    return response.data;
  },

  delete: async (meetupId: string) => {
    const response = await api.delete(`/meetups/${meetupId}`);
    return response.data;
  },
};

export default api;