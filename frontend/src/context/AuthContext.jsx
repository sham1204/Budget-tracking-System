import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('spendwise_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('spendwise_token') || null);
  const [loading, setLoading] = useState(true);

  // Fetch current user details on app mount if token exists
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('spendwise_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('spendwise_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.error('Session initialization error:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token: receivedToken, user: receivedUser } = res.data;
        setToken(receivedToken);
        setUser(receivedUser);
        localStorage.setItem('spendwise_token', receivedToken);
        localStorage.setItem('spendwise_user', JSON.stringify(receivedUser));
        return { success: true, user: receivedUser };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err) {
      const isUnverified = err.response?.data?.isUnverified || false;
      const message =
        err.response?.data?.message || 'Login failed. Please check your credentials.';
      return {
        success: false,
        message,
        isUnverified,
        email: err.response?.data?.email || email,
      };
    }
  };

  // Register handler
  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      return {
        success: true,
        isUnverified: res.data.isUnverified || false,
        message: res.data.message,
        email: res.data.email,
        name: res.data.name,
      };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.errors?.[0]?.message ||
        'Registration failed. Please review your input.';
      return { success: false, message };
    }
  };

  // Verify OTP handler
  const verifyOtp = async (email, otp) => {
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      return {
        success: true,
        message: res.data.message,
        user: res.data.user,
        token: res.data.token,
      };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'OTP verification failed. Please try again.';
      return {
        success: false,
        message,
        remainingAttempts: err.response?.data?.remainingAttempts,
      };
    }
  };

  // Resend OTP handler
  const resendOtp = async (email) => {
    try {
      const res = await api.post('/auth/resend-otp', { email });
      return {
        success: true,
        message: res.data.message,
      };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Could not resend OTP. Please try again.';
      return {
        success: false,
        message,
        remainingSeconds: err.response?.data?.remainingSeconds,
      };
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('spendwise_token');
    localStorage.removeItem('spendwise_user');
  };

  // Update user profile locally and via API
  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('spendwise_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        verifyOtp,
        resendOtp,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
