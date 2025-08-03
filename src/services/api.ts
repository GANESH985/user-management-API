const API_BASE_URL = 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiService {
  private getAuthHeaders(includeToken: boolean = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (includeToken) {
      const token = localStorage.getItem('authToken');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    try {
      const data = await response.json();
      
      if (!response.ok) {
        throw new ApiError(response.status, data.message || 'An error occurred');
      }
      
      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Handle JSON parsing errors or network errors
      console.error('Response handling error:', error);
      throw new ApiError(0, 'Network or server error. Please check your connection and try again.');
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL.split('/api')[0]}/`);
      return this.handleResponse(response);
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  }

  // Authentication
  async login(email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: this.getAuthHeaders(false), // Don't include auth token for login
        body: JSON.stringify({ email, password })
      });
      
      const result = await this.handleResponse(response);
      
      // Store token in localStorage
      if (result.data?.token) {
        localStorage.setItem('authToken', result.data.token);
      }
      
      return result;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async register(name: string, email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: this.getAuthHeaders(false), // Don't include auth token for registration
        body: JSON.stringify({ name, email, password })
      });
      
      const result = await this.handleResponse(response);
      
      // Store token in localStorage
      if (result.data?.token) {
        localStorage.setItem('authToken', result.data.token);
      }
      
      return result;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('authToken');
  }

  // Users
  async getAllUsers() {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserById(id: string) {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createUser(name: string, email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ name, email, password })
    });
    return this.handleResponse(response);
  }

  async updateUser(id: string, name: string, email: string, password?: string) {
    const body: any = { name, email };
    if (password) {
      body.password = password;
    }

    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(body)
    });
    return this.handleResponse(response);
  }

  async deleteUser(id: string) {
    const response = await fetch(`${API_BASE_URL}/user/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async searchUsers(name: string) {
    const response = await fetch(`${API_BASE_URL}/search?name=${encodeURIComponent(name)}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
}

export const apiService = new ApiService();
export { ApiError };