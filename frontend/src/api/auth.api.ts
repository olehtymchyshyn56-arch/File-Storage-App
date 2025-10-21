import { apiClient } from './axios';
import type { User } from '../types/user';

export const authApi = {
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/users/me');
    return response.data.data;
  },

  logout: async () => {
    try {
      await apiClient.get('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  hasToken: (): boolean => {
    // Перевіряємо чи є користувач в localStorage
    const user = localStorage.getItem('user');
    return !!user;
  },

  getToken: (): string | null => {
    return null;
  },

  setToken: (_token: string): void => {
    console.warn('setToken is deprecated with httpOnly cookies');
  },

  setUser: (user: User): void => {
    localStorage.setItem('user', JSON.stringify(user));
  },

  getUserFromStorage: (): User | null => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },
};
