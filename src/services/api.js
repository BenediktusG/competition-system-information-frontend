// File: /src/services/api.js
import axios from "axios";

// 1. Buat Instance Axios (Private)
const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // Izinkan cookie httpOnly
});

// 2. Bungkus dalam Objek Service
const api = {
  // ============================================================
  // A. Wrapper Axios Standar (Agar kode lama tidak error)
  // ============================================================
  get: (url, config) => instance.get(url, config),
  post: (url, data, config) => instance.post(url, data, config),
  put: (url, data, config) => instance.put(url, data, config),
  delete: (url, config) => instance.delete(url, config),
  patch: (url, data, config) => instance.patch(url, data, config),

  // ============================================================
  // B. Method Spesifik untuk Fitur Baru (Digunakan di Page Baru)
  // ============================================================

  /**
   * Mengambil daftar lomba yang sudah tayang (Status: ACCEPTED)
   * @param {Object} params - Query params (sort, search, categoryId)
   */
  getActiveCompetitions: (params) => instance.get("/competitions", { params }),

  /**
   * [BARU] Mengambil daftar lomba yang menunggu moderasi (Status: PENDING)
   * Endpoint: GET /competitions/admin/pending
   */
  getPendingCompetitions: () => instance.get("/competitions/admin/pending"),

  /**
   * [BARU] Mengubah status lomba (Approve/Reject)
   * Endpoint: PUT /competitions/:id/status
   * @param {string} id - ID Lomba
   * @param {string} status - 'ACCEPTED' | 'REJECTED'
   */
  updateCompetitionStatus: (id, status) =>
    instance.put(`/competitions/${id}/status`, { status }),

  /**
   * Menghapus lomba secara permanen
   */
  deleteCompetition: (id) => instance.delete(`/competitions/${id}`),

  /**
   * Mengambil detail satu lomba
   */
  getCompetitionById: (id) => instance.get(`/competitions/${id}`),

  /**
   * Mengambil daftar kategori (Untuk dropdown form)
   */
  getCategories: () => instance.get("/categories"),
};

export default api;
