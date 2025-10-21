export enum PermissionLevel {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
}

export interface Permission {
  id: string;
  resourceId: string;
  resourceType: 'FILE' | 'FOLDER';
  resourceName: string;
  permissionLevel: PermissionLevel;
  sharedBy: {
    id: string;
    name: string;
    email: string;
  };
  sharedWith: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SharePermissionRequest {
  email: string;
  permission: PermissionLevel;
  fileId?: string;
  folderId?: string;
  recursive?: boolean;
}