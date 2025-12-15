import axios from 'axios';

const API_URL = 'http://localhost:8000'; // Teri FastAPI ka URL

const api = axios.create({
    baseURL: API_URL,
});

// Request interceptor: Har request me Token add karega
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
export { API_URL };