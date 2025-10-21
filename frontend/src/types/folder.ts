export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  userId: string;
  isStarred?: boolean;
  isDeleted?: boolean;
  deletedAt?: string | null;
  lastAccessedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  children?: Folder[];
  files?: number;
  _count?: {
    children: number;
    files: number;
  };
}

export interface CreateFolderRequest {
  name: string;
  parentId?: string;
}

export interface UpdateFolderRequest {
  name?: string;
  parentId?: string;
}

export interface FolderTree extends Folder {
  children: FolderTree[];
  isExpanded?: boolean;
  level?: number;
}
