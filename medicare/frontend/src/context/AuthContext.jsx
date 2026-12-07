import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const ROLE_HOME = {
  PATIENT: '/patient/dashboard',
  DOCTOR: '/doctor/dashboard',
  PHARMACIST: '/pharmacist/dashboard',
  ADMIN: '/admin/dashboard'
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('medicare_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [cart, setCart] = useState([]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('medicare_token', data.token);
    localStorage.setItem('medicare_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('medicare_token', data.token);
    localStorage.setItem('medicare_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('medicare_token');
    localStorage.removeItem('medicare_user');
    setUser(null);
    setCart([]);
  };

  const addToCart = (med, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === med.id);
      if (existing) {
        return prev.map((i) => (i.id === med.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { ...med, qty }];
    });
  };

  const updateCartQty = (id, qty) => {
    if (qty <= 0) setCart((prev) => prev.filter((i) => i.id !== id));
    else setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  };

  const clearCart = () => setCart([]);

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, cart, addToCart, updateCartQty, clearCart }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
