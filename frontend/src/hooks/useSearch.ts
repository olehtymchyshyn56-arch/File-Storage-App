import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../api/search.api';
import type { SearchParams, SearchResponse } from '../types/search';

export const useSearch = (params: SearchParams, enabled: boolean = true) => {
  return useQuery<SearchResponse>({
    queryKey: ['search', params],
    queryFn: async () => {
      try {
        const result = await searchApi.search(params);
        console.log('Search result:', result);
        
       
        if (!result || typeof result !== 'object') {
          console.error('Invalid search result:', result);
          return {
            results: [],
            total: 0,
            page: 0,
            limit: 20,
            totalPages: 0,
          };
        }
        
        if (!Array.isArray(result.results)) {
          console.error('Search result.results is not an array:', result.results);
          return {
            results: [],
            total: result.total || 0,
            page: result.page || 0,
            limit: result.limit || 20,
            totalPages: result.totalPages || 0,
          };
        }
        
        return result;
      } catch (error) {
        console.error('Search error:', error);
        throw error;
      }
    },
    enabled: enabled && params.query.trim().length > 0,
    staleTime: 30000,
    cacheTime: 300000,
  });
};

export const useSearchShared = (params: SearchParams, enabled: boolean = true) => {
  return useQuery<SearchResponse>({
    queryKey: ['searchShared', params],
    queryFn: async () => {
      try {
        const result = await searchApi.searchShared(params);
        console.log('Search shared result:', result);
        
        if (!result || typeof result !== 'object') {
          console.error('Invalid search shared result:', result);
          return {
            results: [],
            total: 0,
            page: 0,
            limit: 20,
            totalPages: 0,
          };
        }
        
        if (!Array.isArray(result.results)) {
          console.error('Search shared result.results is not an array:', result.results);
          return {
            results: [],
            total: result.total || 0,
            page: result.page || 0,
            limit: result.limit || 20,
            totalPages: result.totalPages || 0,
          };
        }
        
        return result;
      } catch (error) {
        console.error('Search shared error:', error);
        throw error;
      }
    },
    enabled: enabled && params.query.trim().length > 0,
    staleTime: 30000,
    cacheTime: 300000,
  });
};