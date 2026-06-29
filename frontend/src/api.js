import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 60000, // 60s timeout for longer repository analysis calls
});

// Request interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
