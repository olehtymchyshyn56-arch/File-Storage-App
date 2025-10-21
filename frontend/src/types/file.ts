export interface File {
  id: string;
  name: string;
  originalName: string;
  size: number;
  mimetype: string;
  url: string;
  folderId: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
  folder?: {
    id: string;
    name: string;
  };
}

export interface FileUpload {
  file: File;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

export interface FileUploadRequest {
  file: File;
  folderId?: string;
}

export interface FileUpdateRequest {
  name?: string;
  folderId?: string;
}
