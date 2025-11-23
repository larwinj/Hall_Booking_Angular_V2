export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: { [key: string]: string[] };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string;
  success?: string;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface MenuItem {
  label: string;
  routerLink?: string;
  icon?: string;
  children?: MenuItem[];
  roles?: string[];
}

export type UserRole = 'customer' | 'moderator' | 'admin';