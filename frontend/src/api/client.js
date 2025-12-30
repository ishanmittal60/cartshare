import axios from 'axios';
import { appConfig } from '../config/env.js';

const client = axios.create({
  baseURL: appConfig.apiUrl,
  withCredentials: true,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('cartshare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
