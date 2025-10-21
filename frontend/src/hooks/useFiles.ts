import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { filesApi } from '../api/files.api';
import type { FileUpdateRequest } from '../types/file';

export const useFiles = (folderId?: string) => {
  const queryClient = useQueryClient();

  const {
    data: files = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['files', folderId],
    queryFn: () => filesApi.getAll(folderId),
    staleTime: 5 * 60 * 1000, 
  });

  const uploadFileMutation = useMutation({
    mutationFn: ({ file, folderId }: { file: globalThis.File; folderId?: string }) =>
      filesApi.upload(file, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
    onError: (error) => {
      console.error('File upload error:', error);
    },
  });

  const updateFileMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FileUpdateRequest }) =>
      filesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: filesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
  });

  const searchFilesMutation = useMutation({
    mutationFn: filesApi.search,
  });

  return {
    files,
    
    isLoading,
    error,
    
    refetch,
    
    uploadFile: uploadFileMutation.mutateAsync,
    updateFile: updateFileMutation.mutateAsync,
    deleteFile: deleteFileMutation.mutateAsync,
    searchFiles: searchFilesMutation.mutateAsync,
    
    isUploading: uploadFileMutation.isPending,
    isUpdating: updateFileMutation.isPending,
    isDeleting: deleteFileMutation.isPending,
    isSearching: searchFilesMutation.isPending,
  };
};
