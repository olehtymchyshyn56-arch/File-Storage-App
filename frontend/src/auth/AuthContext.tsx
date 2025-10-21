import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import { errorHandler } from '../utils/errorHandler';
import type { User, AuthContextType } from '../types/user';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Спочатку перевіряємо чи є збережений користувач
        const savedUser = authApi.getUserFromStorage();
        if (savedUser) {
          setUser(savedUser);
          // Перевіряємо чи токен все ще валідний
          if (authApi.hasToken()) {
            try {
              const currentUser = await authApi.getCurrentUser();
              setUser(currentUser);
              authApi.setUser(currentUser);
            } catch (error) {
              // Токен невалідний, очищаємо дані
              console.warn('Token validation failed, clearing user data');
              authApi.logout();
              setUser(null);
            }
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        const appError = errorHandler.handleAsyncError(error);
        console.error('Initialization authorization error:', appError);
        authApi.logout();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (): Promise<void> => {
    try {
      const currentUser = await authApi.getCurrentUser();
      setUser(currentUser);
      authApi.setUser(currentUser);
    } catch (error) {
      const appError = errorHandler.handleAsyncError(error);
      console.error('Login error:', appError);
      authApi.logout();
      throw appError;
    }
  };

  const logout = async (): Promise<void> => {
    await authApi.logout();
    setUser(null);
  };

  const updateUser = (updatedUser: User): void => {
    setUser(updatedUser);
    authApi.setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
