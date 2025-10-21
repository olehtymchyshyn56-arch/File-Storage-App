import { apiClient } from './axios';
import type { File, FileUpdateRequest } from '../types/file';

export const filesApi = {
  getAll: async (folderId?: string): Promise<File[]> => {
    const params = folderId ? { folderId } : {};
    const response = await apiClient.get('/files', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<File> => {
    const response = await apiClient.get(`/files/${id}`);
    return response.data.data;
  },

  upload: async (file: globalThis.File, folderId?: string): Promise<File> => {
    console.log('Start uploading file:', file.name, 'size:', file.size, 'type:', file.type);
    
    const formData = new FormData();
    formData.append('file', file);

    const params: Record<string, string> = {};
    if (folderId && folderId !== 'undefined' && folderId !== 'null') {
      params.folderId = folderId;
    }
    console.log('Request parameters:', params);
    
    try {
      const response = await apiClient.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        params: Object.keys(params).length > 0 ? params : undefined,
        timeout: 120000, 
        maxContentLength: 50 * 1024 * 1024, // 50MB
        maxBodyLength: 50 * 1024 * 1024, // 50MB
      });
      console.log('File uploaded successfully:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  },

  update: async (id: string, data: FileUpdateRequest): Promise<File> => {
    const response = await apiClient.patch(`/files/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/files/${id}`);
  },

  download: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/files/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  getViewUrl: (id: string): string => {
    const baseUrl = apiClient.defaults.baseURL || '';
    return `${baseUrl}/files/${id}/secure-access`;
  },

  search: async (query: string): Promise<File[]> => {
    const response = await apiClient.get('/files/search', {
      params: { q: query },
    });
    return response.data.data;
  },
};
