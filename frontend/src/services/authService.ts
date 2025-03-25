import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  };
}

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

/**
 * Login a user with email and password
 */
export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await axios.post(`${API_URL}/accounts/login/`, { email, password });
  return response.data;
};

/**
 * Register a new user
 */
export const registerUser = async (userData: RegisterData): Promise<LoginResponse> => {
  const response = await axios.post(`${API_URL}/accounts/register/`, userData);
  return response.data;
};

/**
 * Get a guest token for guest checkout
 */
export const getGuestToken = async (): Promise<{ token: string }> => {
  const response = await axios.post(`${API_URL}/accounts/guest-token/`);
  return response.data;
};

/**
 * Logout the current user
 */
export const logoutUser = async (): Promise<void> => {
  const token = localStorage.getItem('token');
  if (token) {
    await axios.post(
      `${API_URL}/accounts/logout/`, 
      {}, 
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    localStorage.removeItem('token');
  }
};
