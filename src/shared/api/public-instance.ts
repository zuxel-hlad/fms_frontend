import axios from 'axios';

export const publicInstance = axios.create({ baseURL: import.meta.env.VITE_API_URL });
