import { apiClient } from './axios';
import type { SearchResponse, SearchParams } from '../types/search';

export const searchApi = {
  search: async (params: SearchParams): Promise<SearchResponse> => {
    const searchParams = new URLSearchParams();
    
    searchParams.append('query', params.query);
    
    if (params.type) {
      searchParams.append('type', params.type);
    }
    
    if (params.folderId) {
      searchParams.append('folderId', params.folderId);
    }
    
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    
    if (params.limit !== undefined) {
      searchParams.append('limit', params.limit.toString());
    }

    console.log('Search API call:', `/search?${searchParams.toString()}`);
    const response = await apiClient.get(`/search?${searchParams.toString()}`);
    console.log('Search API response:', response.data);
    
    const responseData = response.data;
    if (!responseData || typeof responseData !== 'object') {
      console.error('Invalid search response structure:', responseData);
      return {
        results: [],
        total: 0,
        page: 0,
        limit: 20,
        totalPages: 0,
      };
    }
    

    const data = responseData.data || responseData;
    console.log('Extracted search data:', data);
    
    if (!Array.isArray(data.results)) {
      console.error('Search results is not an array:', data.results);
      return {
        results: [],
        total: data.total || 0,
        page: data.page || 0,
        limit: data.limit || 20,
        totalPages: data.totalPages || 0,
      };
    }
    
    return data;
  },

  searchShared: async (params: SearchParams): Promise<SearchResponse> => {
    const searchParams = new URLSearchParams();
    
    searchParams.append('query', params.query);
    
    if (params.type) {
      searchParams.append('type', params.type);
    }
    
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    
    if (params.limit !== undefined) {
      searchParams.append('limit', params.limit.toString());
    }

    console.log('Search Shared API call:', `/search/shared?${searchParams.toString()}`);
    const response = await apiClient.get(`/search/shared?${searchParams.toString()}`);
    console.log('Search Shared API response:', response.data);
    
    const responseData = response.data;
    if (!responseData || typeof responseData !== 'object') {
      console.error('Invalid search shared response structure:', responseData);
      return {
        results: [],
        total: 0,
        page: 0,
        limit: 20,
        totalPages: 0,
      };
    }
    
    const data = responseData.data || responseData;
    console.log('Extracted search shared data:', data);
    
    if (!Array.isArray(data.results)) {
      console.error('Search shared results is not an array:', data.results);
      return {
        results: [],
        total: data.total || 0,
        page: data.page || 0,
        limit: data.limit || 20,
        totalPages: data.totalPages || 0,
      };
    }
    
    return data;
  },
};