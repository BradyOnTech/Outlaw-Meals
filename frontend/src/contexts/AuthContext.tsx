import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import jwtDecode from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser, getGuestToken } from '../services/authService';

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_guest?: boolean;
}

interface JwtPayload {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_guest?: boolean;
  exp: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  continueAsGuest: () => Promise<void>;
  clearError: () => void;
}

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decodedToken = jwtDecode<JwtPayload>(token);
        
        // Check if token is expired
        const currentTime = Date.now() / 1000;
        if (decodedToken.exp < currentTime) {
          // Token is expired
          localStorage.removeItem('token');
          setUser(null);
        } else {
          // Token is valid
          setUser({
            id: decodedToken.user_id,
            email: decodedToken.email,
            first_name: decodedToken.first_name,
            last_name: decodedToken.last_name,
            is_guest: decodedToken.is_guest
          });
        }
      } catch (err) {
        // Invalid token
        localStorage.removeItem('token');
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await loginUser(email, password);
      localStorage.setItem('token', data.token);
      
      const decodedToken = jwtDecode<JwtPayload>(data.token);
      setUser({
        id: decodedToken.user_id,
        email: decodedToken.email,
        first_name: decodedToken.first_name,
        last_name: decodedToken.last_name
      });
      
      navigate('/');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setLoading(true);
      setError(null);
      const data = await registerUser(userData);
      localStorage.setItem('token', data.token);
      
      const decodedToken = jwtDecode<JwtPayload>(data.token);
      setUser({
        id: decodedToken.user_id,
        email: decodedToken.email,
        first_name: decodedToken.first_name,
        last_name: decodedToken.last_name
      });
      
      navigate('/');
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const continueAsGuest = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getGuestToken();
      localStorage.setItem('token', data.token);
      
      const decodedToken = jwtDecode<JwtPayload>(data.token);
      setUser({
        id: decodedToken.user_id,
        email: decodedToken.email || 'guest@example.com',
        first_name: decodedToken.first_name || 'Guest',
        last_name: decodedToken.last_name || 'User',
        is_guest: true
      });
      
      navigate('/');
    } catch (err) {
      setError('Failed to continue as guest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    isAuthenticated: !!user && !user.is_guest,
    isGuest: !!user?.is_guest,
    loading,
    error,
    login,
    register,
    logout,
    continueAsGuest,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
