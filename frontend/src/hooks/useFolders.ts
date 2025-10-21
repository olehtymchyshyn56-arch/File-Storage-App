import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foldersApi } from '../api/folders.api';
import type { UpdateFolderRequest } from '../types/folder';

export const useFolders = (parentId?: string) => {
  const queryClient = useQueryClient();

  const {
    data: folders = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['folders', parentId],
    queryFn: () => foldersApi.getAll(parentId),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: folderTree = [],
    isLoading: isTreeLoading,
  } = useQuery({
    queryKey: ['folders', 'tree'],
    queryFn: foldersApi.getTree,
    staleTime: 5 * 60 * 1000,
  });

  const createFolderMutation = useMutation({
    mutationFn: foldersApi.create,
    onSuccess: (newFolder) => {
      queryClient.setQueryData(['folders'], (oldData: any) => {
        if (!oldData) return [newFolder];
        return [...oldData, newFolder];
      });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree'] });
    },
  });

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateFolderRequest }) =>
      foldersApi.update(id, data),
    onSuccess: (updatedFolder) => {
      queryClient.setQueryData(['folders'], (oldData: any) => {
        if (!oldData) return [updatedFolder];
        return oldData.map((folder: any) => 
          folder.id === updatedFolder.id ? updatedFolder : folder
        );
      });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree'] });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: foldersApi.delete,
    onSuccess: (_, deletedId) => {
      queryClient.setQueryData(['folders'], (oldData: any) => {
        if (!oldData) return [];
        return oldData.filter((folder: any) => folder.id !== deletedId);
      });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree'] });
    },
  });

  const moveFolderMutation = useMutation({
    mutationFn: ({ id, parentId }: { id: string; parentId: string | null }) =>
      foldersApi.move(id, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  return {
    folders,
    folderTree,
    
    isLoading,
    isTreeLoading,
    error,
    
    refetch,
    
    createFolder: createFolderMutation.mutateAsync,
    updateFolder: updateFolderMutation.mutateAsync,
    deleteFolder: deleteFolderMutation.mutateAsync,
    moveFolder: moveFolderMutation.mutateAsync,
    
    isCreating: createFolderMutation.isPending,
    isUpdating: updateFolderMutation.isPending,
    isDeleting: deleteFolderMutation.isPending,
    isMoving: moveFolderMutation.isPending,
  };
};

export const useStarredFolders = () => {
  const queryClient = useQueryClient();

  const {
    data: starredFolders = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['folders', 'starred'],
    queryFn: foldersApi.getStarred,
    staleTime: 5 * 60 * 1000,
  });

  const toggleStarMutation = useMutation({
    mutationFn: foldersApi.toggleStar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  return {
    starredFolders,
    isLoading,
    error,
    toggleStar: toggleStarMutation.mutateAsync,
    isToggling: toggleStarMutation.isPending,
  };
};

export const useRecentFolders = (limit: number = 10) => {
  const {
    data: recentFolders = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['folders', 'recent', limit],
    queryFn: () => foldersApi.getRecent(limit),
    staleTime: 2 * 60 * 1000,
  });

  return {
    recentFolders,
    isLoading,
    error,
  };
};
export const useTrashFolders = () => {
  const queryClient = useQueryClient();

  const {
    data: trashFolders = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['folders', 'trash'],
    queryFn: foldersApi.getTrash,
    staleTime: 5 * 60 * 1000,
  });

  const moveToTrashMutation = useMutation({
    mutationFn: foldersApi.moveToTrash,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const restoreFromTrashMutation = useMutation({
    mutationFn: foldersApi.restoreFromTrash,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const clearTrashMutation = useMutation({
    mutationFn: foldersApi.clearTrash,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  return {
    trashFolders,
    isLoading,
    error,
    moveToTrash: moveToTrashMutation.mutateAsync,
    restoreFromTrash: restoreFromTrashMutation.mutateAsync,
    clearTrash: clearTrashMutation.mutateAsync,
    isMovingToTrash: moveToTrashMutation.isPending,
    isRestoring: restoreFromTrashMutation.isPending,
    isClearingTrash: clearTrashMutation.isPending,
  };
};

export const useClearTrash = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: foldersApi.clearTrash,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });
};
