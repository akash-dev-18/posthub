import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper: Token se email nikal ke backend se baki details lao
  const loadUserFromToken = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const decoded = jwtDecode(token);
      
      // Step 1: Backend se fresh data mango (Role ke liye)
      // Note: Hum '/users/{email}' call kar rahe hain
      const res = await api.get(`/users/${decoded.sub}`);
      
      // Step 2: Pura user object save karo (Name, Role, Email sab)
      setUser(res.data);
      
    } catch (error) {
      console.error("User load failed", error);
      localStorage.removeItem('token'); // Token kharab hai to hata do
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // 1. App Start hone par chalega
  useEffect(() => {
    loadUserFromToken();
  }, []);

  // 2. Login Function
  const login = async (username, password) => {
    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);

      const res = await api.post('/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      localStorage.setItem('token', res.data.access_token);
      
      // Login success hote hi turant user details load karo
      await loadUserFromToken(); 
      
      toast.success("Login Successful!");
      return true;
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Invalid Credentials");
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success("Logged out");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};