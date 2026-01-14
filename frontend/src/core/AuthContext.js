import React, { createContext, useState, useEffect, useContext } from 'react';
import api from './api'; // Import the API utility

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // To check if initial authentication check is done

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (accessToken && refreshToken) {
      // In a real app, you'd verify these tokens with your backend
      // For now, we'll assume they are valid if present
      setIsAuthenticated(true);
      // You might also decode the accessToken to get user info or fetch user info from backend
      // For simplicity, we'll just set a placeholder user
      setUser({ username: 'Authenticated User', role: 'UNKNOWN' });
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.login(username, password); // Use the actual API login function

      if (response.success) {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        const user = response.user; // Assuming the API returns user info
        setIsAuthenticated(true);
        setUser(user);
        return { success: true, user };
      } else {
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login API error:', error);
      return { success: false, message: 'An error occurred during login.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setIsAuthenticated(false);
    setUser(null);
  };

  const authContextValue = {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};