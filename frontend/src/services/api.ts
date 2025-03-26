import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

// Base API URL - will be different in production vs development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for cookies/authentication
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    
    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh the token
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
          refresh: refreshToken,
        });
        
        const { access } = response.data;
        localStorage.setItem('token', access);
        
        // Retry the original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh fails, log out the user
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Generic request function with types
export const request = async <T = any, R = AxiosResponse<T>>(
  config: AxiosRequestConfig
): Promise<R> => {
  try {
    const response = await apiClient(config);
    return response as R;
  } catch (error) {
    return Promise.reject(error);
  }
};

// Helper methods for common HTTP methods
export const api = {
  get: <T = any>(url: string, config?: AxiosRequestConfig) => 
    request<T>({ ...config, method: 'get', url }),
  
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    request<T>({ ...config, method: 'post', url, data }),
  
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    request<T>({ ...config, method: 'put', url, data }),
  
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    request<T>({ ...config, method: 'patch', url, data }),
  
  delete: <T = any>(url: string, config?: AxiosRequestConfig) => 
    request<T>({ ...config, method: 'delete', url }),
};

export default api;
