// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,

  // PENTING: Ini mengizinkan browser mengirim dan menerima
  // httpOnly cookies dari backend (untuk sesi JWT kita)
  withCredentials: true,
});

export default api;
