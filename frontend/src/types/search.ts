export enum SearchType {
  ALL = 'ALL',
  FILES = 'FILES',
  FOLDERS = 'FOLDERS',
}

export interface SearchResult {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path?: string;
  size?: number;
  mimetype?: string;
  createdAt: string;
  updatedAt: string;
  folderId?: string | null;
  folderName?: string | null;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchParams {
  query: string;
  type?: SearchType;
  folderId?: string;
  page?: number;
  limit?: number;
}
