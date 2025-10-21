import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { permissionsApi } from '../api/permissions.api';
// import type { SharePermissionRequest } from '../types/permission';

export const usePermissions = () => {
  const queryClient = useQueryClient();

  const {
    data: sharedWithMe = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['permissions', 'shared-with-me'],
    queryFn: permissionsApi.getSharedWithMe,
    staleTime: 5 * 60 * 1000,
  });

  const sharePermissionMutation = useMutation({
    mutationFn: permissionsApi.share,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
    },
  });

  const revokePermissionMutation = useMutation({
    mutationFn: ({ resourceType, resourceId }: { resourceType: 'FILE' | 'FOLDER'; resourceId: string }) =>
      permissionsApi.revoke(resourceType, resourceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
    },
  });

  return {
    sharedWithMe,
    isLoading,
    error,

    sharePermission: sharePermissionMutation.mutateAsync,
    revokePermission: revokePermissionMutation.mutateAsync,
    refetch,

    isSharing: sharePermissionMutation.isPending,
    isRevoking: revokePermissionMutation.isPending,
  };
};
