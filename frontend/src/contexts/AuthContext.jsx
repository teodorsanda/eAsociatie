import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [associations, setAssociations] = useState([]);
  const [currentAssociation, setCurrentAssociation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await api.get('/api/v1/auth/me');
      if (response.data.success) {
        setUser(response.data.data.user);
        setAssociations(response.data.data.associations || []);
        if (response.data.data.associations?.length > 0) {
          const primary = response.data.data.associations.find(a => a.isPrimary) || response.data.data.associations[0];
          setCurrentAssociation(primary);
        }
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post('/api/v1/auth/login', { email, password });
    if (response.data.success) {
      const { token: newToken, user: userData, associations: userAssocs } = response.data.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      setAssociations(userAssocs || []);
      if (userAssocs?.length > 0) {
        const primary = userAssocs.find(a => a.isPrimary) || userAssocs[0];
        setCurrentAssociation(primary);
      }
      return { success: true };
    }
    return { success: false, message: response.data.message };
  };

  const register = async (userData) => {
    const response = await api.post('/api/v1/auth/register', userData);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setAssociations([]);
    setCurrentAssociation(null);
  };

  const switchAssociation = (association) => {
    setCurrentAssociation(association);
  };

  const isAdmin = user?.role === 'property_admin' || user?.role === 'association_admin';

  const value = {
    user,
    associations,
    currentAssociation,
    loading,
    token,
    isAdmin,
    login,
    register,
    logout,
    switchAssociation,
    fetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
