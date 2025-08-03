import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  useEffect(() => {
    // Check if user is authenticated on mount
    const token = localStorage.getItem('authToken');
    if (token) {
      // In a real app, you'd validate the token with the server
      setAuthState(prev => ({
        ...prev,
        isAuthenticated: true,
        isLoading: false
      }));
    } else {
      setAuthState(prev => ({
        ...prev,
        isLoading: false
      }));
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      setAuthState({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false
      });
      return response;
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false
      }));
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await apiService.register(name, email, password);
      setAuthState({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false
      });
      return response;
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false
      }));
      throw error;
    }
  };

  const logout = () => {
    apiService.logout();
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false
    });
  };

  return {
    ...authState,
    login,
    register,
    logout
  };
};