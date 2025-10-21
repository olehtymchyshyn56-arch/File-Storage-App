import { apiClient } from './axios';
import type { User } from '../types/user';

export interface UpdateUserRequest {
  displayName?: string;
  photoUrl?: string;
}

export interface UpdateUserResponse {
  success: boolean;
  data: User;
}

export const usersApi = {
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  updateProfile: async (data: UpdateUserRequest): Promise<User> => {
    const response = await apiClient.put<UpdateUserResponse>('/users/me', data);
    return response.data.data;
  },
};