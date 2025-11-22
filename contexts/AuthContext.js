'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '../lib/api';
import { getTokenInfo, isTokenExpired } from '../lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = apiClient.getToken();
      
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      if (isTokenExpired(token)) {
        apiClient.removeToken();
        setUser(null);
        setLoading(false);
        return;
      }

      const tokenInfo = getTokenInfo(token);
      if (tokenInfo) {
        setUser({
          token,
          ...tokenInfo,
        });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      console.log('AuthContext: Starting login...');
      const response = await apiClient.login(username, password);
      console.log('AuthContext: Login response:', response);
      
      // Check if token was set in apiClient (handles various response formats)
      const token = apiClient.getToken();
      console.log('AuthContext: Token retrieved:', token ? 'Token exists' : 'No token');
      
      if (token) {
        const tokenInfo = getTokenInfo(token);
        console.log('AuthContext: Token info:', tokenInfo);
        if (tokenInfo && !tokenInfo.isExpired) {
          setUser({
            token,
            ...tokenInfo,
          });
          return { success: true };
        } else {
          const errorMsg = tokenInfo?.isExpired ? 'Token expired' : 'Invalid token format';
          console.error('AuthContext: Token validation failed:', errorMsg);
          return { success: false, error: errorMsg };
        }
      }
      
      // If no token, check response for error message or token in different format
      console.log('AuthContext: No token found, checking response format:', response);
      const errorMsg = response.message || response.error || response.Message || 'Invalid response from server - no token received';
      return { 
        success: false, 
        error: errorMsg
      };
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      return { 
        success: false, 
        error: error.message || 'Login failed - please check your credentials and try again' 
      };
    }
  };

  const logout = () => {
    apiClient.logout();
    setUser(null);
    router.push('/login');
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user && !user.isExpired,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

