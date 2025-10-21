import { apiClient } from './axios';
import type { Permission, SharePermissionRequest, PermissionLevel } from '../types/permission';

const adaptSharedResource = (resource: any): Permission => ({
  id: resource.id,
  resourceId: resource.id,
  resourceType: resource.type.toUpperCase() as 'FILE' | 'FOLDER',
  resourceName: resource.name,
  permissionLevel: resource.permission,
  sharedBy: {
    id: resource.grantedBy.id,
    name: resource.grantedBy.name || resource.grantedBy.displayName || 'Unknown user',
    email: resource.grantedBy.email,
  },
  sharedWith: {
    id: '',
    name: '',
    email: '',
  },
  createdAt: resource.createdAt,
  updatedAt: resource.createdAt,
});

export const permissionsApi = {
  share: async (data: SharePermissionRequest): Promise<Permission> => {
    const response = await apiClient.post('/permissions/share', data);
    return response.data.data;
  },

  getSharedWithMe: async (): Promise<Permission[]> => {
    const response = await apiClient.get('/permissions');
    return response.data.data.map(adaptSharedResource);
  },

  getResourcePermissions: async (resourceType: 'FILE' | 'FOLDER', resourceId: string): Promise<Permission[]> => {
    const type = resourceType.toLowerCase() as 'file' | 'folder';
    const response = await apiClient.get(`/permissions/resource/${type}/${resourceId}`);
    return response.data.data;
  },

  updatePermission: async (permissionId: string, permissionLevel: PermissionLevel): Promise<Permission> => {
    const response = await apiClient.patch(`/permissions/${permissionId}`, { permission: permissionLevel });
    return response.data.data;
  },

  revoke: async (resourceType: 'FILE' | 'FOLDER', resourceId: string): Promise<void> => {
    const type = resourceType.toLowerCase() as 'file' | 'folder';
    await apiClient.delete(`/permissions/revoke/${type}/${resourceId}`);
  },
};