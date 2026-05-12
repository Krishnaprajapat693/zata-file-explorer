export interface User {
  id: string;
  username: string;
  role: 'admin' | 'subuser';
  lastLogin?: string;
  createdAt?: string;
  isActive?: boolean;
  policies?: Policy[];
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

export interface Permissions {
  allowed: string[];
  denied: string[];
}

export interface Bucket {
  name: string;
  creationDate: string;
}

export interface FileItem {
  name: string;
  key: string;
  size?: number;
  lastModified?: string;
  type: 'file' | 'folder';
  etag?: string;
}

export interface FileListResponse {
  success: boolean;
  bucket: string;
  prefix: string;
  folders: FileItem[];
  files: FileItem[];
  isTruncated: boolean;
  nextToken?: string;
}

export interface PolicyStatement {
  effect: 'Allow' | 'Deny';
  actions: string[];
  resources: string[];
}

export interface Policy {
  _id: string;
  name: string;
  description: string;
  statements: PolicyStatement[];
  isDefault: boolean;
  createdAt?: string;
}

export interface SubUser {
  _id: string;
  username: string;
  role: string;
  isActive: boolean;
  policies: Policy[];
  createdAt: string;
  lastLogin?: string;
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
}
