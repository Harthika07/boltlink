import axios from 'axios';

const API_URL = `http://${window.location.hostname}:5000/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const registerUser = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const getMyUrls = async () => {
  const response = await api.get('/url/my-urls');
  return response.data;
};

export const shortenUrl = async (urlData) => {
  const response = await api.post('/url/shorten', urlData);
  return response.data;
};

export const updateUrl = async (id, originalUrl) => {
  const response = await api.put(`/url/${id}`, { originalUrl });
  return response.data;
};

export const deleteUrl = async (id) => {
  const response = await api.delete(`/url/${id}`);
  return response.data;
};

export const getQRCode = async (shortCode) => {
  const response = await api.get(`/url/qr/${shortCode}`);
  return response.data;
};

export const checkPassword = async (shortCode, password) => {
  const response = await api.post(`/url/check-password/${shortCode}`, { password });
  return response.data;
};

export const checkHealth = async (id) => {
  const response = await api.post(`/url/check-health/${id}`);
  return response.data;
};

export const bulkShortenUrls = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/url/bulk-shorten', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const getAnalytics = async (urlId) => {
  const response = await api.get(`/analytics/${urlId}`);
  return response.data;
};

export const getPublicStats = async (shortCode) => {
  const response = await api.get(`/analytics/public/${shortCode}`);
  return response.data;
};

export default api;
