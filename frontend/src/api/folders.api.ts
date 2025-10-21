import { apiClient } from './axios';
import type { Folder, CreateFolderRequest, UpdateFolderRequest } from '../types/folder';

export const foldersApi = {
  getAll: async (parentId?: string): Promise<Folder[]> => {
    const params = parentId ? { parentId } : {};
    const response = await apiClient.get('/folders', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<Folder> => {
    const response = await apiClient.get(`/folders/${id}`);
    return response.data.data;
  },

  create: async (data: CreateFolderRequest): Promise<Folder> => {
    const response = await apiClient.post('/folders', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateFolderRequest): Promise<Folder> => {
    const response = await apiClient.patch(`/folders/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/folders/${id}`);
  },

  getTree: async (): Promise<Folder[]> => {
    const response = await apiClient.get('/folders/tree');
    return response.data.data;
  },

  move: async (id: string, parentId: string | null): Promise<Folder> => {
    const response = await apiClient.patch(`/folders/${id}/move`, { parentId });
    return response.data.data;
  },

  toggleStar: async (id: string): Promise<Folder> => {
    const response = await apiClient.post(`/folders/${id}/star`);
    return response.data.data;
  },

  moveToTrash: async (id: string): Promise<Folder> => {
    const response = await apiClient.post(`/folders/${id}/trash`);
    return response.data.data;
  },

  restoreFromTrash: async (id: string): Promise<Folder> => {
    const response = await apiClient.post(`/folders/${id}/restore`);
    return response.data.data;
  },

  getStarred: async (): Promise<Folder[]> => {
    const response = await apiClient.get('/folders/starred');
    return response.data.data;
  },

  getTrash: async (): Promise<Folder[]> => {
    const response = await apiClient.get('/folders/trash');
    return response.data.data;
  },

  getRecent: async (limit: number = 10): Promise<Folder[]> => {
    const response = await apiClient.get('/folders/recent', { params: { limit } });
    return response.data.data;
  },

  updateLastAccessed: async (id: string): Promise<void> => {
    await apiClient.post(`/folders/${id}/access`);
  },

  clearTrash: async (): Promise<{ message: string; deletedCount: number }> => {
    const response = await apiClient.delete('/folders/trash/clear');
    return response.data.data;
  },
};
