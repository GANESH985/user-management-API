export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T> {
  status: string;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface UsersResponse {
  users: User[];
  count: number;
}

export interface SearchResponse {
  users: User[];
  count: number;
  searchTerm: string;
}