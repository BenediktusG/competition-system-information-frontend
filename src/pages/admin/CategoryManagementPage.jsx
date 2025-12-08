// src/pages/admin/CategoryManagementPage.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";

const CategoryManagementPage = () => {
  // State untuk data
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk form
  const [formData, setFormData] = useState({ name: "" });
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // --- STATE BARU: Melacak ID mana yang sedang dihapus ---
  const [deletingId, setDeletingId] = useState(null);

  // --- 1. Fungsi Fetch Data ---
  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/categories");
      setCategories(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data kategori.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // --- 2. Fungsi Form Handlers ---

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditClick = (category) => {
    setEditingId(category.id);
    setFormData({ name: category.name });
    setFormError(null);
    window.scrollTo(0, 0);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ name: "" });
    setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setFormError("Nama kategori tidak boleh kosong.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, formData);
      } else {
        await api.post("/categories", formData);
      }

      handleCancelEdit();
      fetchCategories();
    } catch (err) {
      setFormError(err.response?.data?.message || "Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- LOGIKA HAPUS DIPERBARUI ---
  const handleDelete = async (id) => {
    // Cegah klik jika sedang loading penghapusan item ini
    if (deletingId === id) return;

    if (
      window.confirm(
        "Yakin ingin menghapus kategori ini? Semua lomba dalam kategori ini akan ikut terhapus."
      )
    ) {
      try {
        setDeletingId(id); // Set status loading untuk ID ini
        await api.delete(`/categories/${id}`);
        fetchCategories();
      } catch (err) {
        alert("Gagal menghapus kategori: " + err.response?.data?.message);
      } finally {
        setDeletingId(null); // Reset status loading
      }
    }
  };

  // --- 3. Render Komponen ---

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Kolom Kiri: Form */}
      <div className="md:col-span-1">
        <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
          <h3 className="text-xl font-semibold mb-4">
            {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Nama Kategori
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                value={formData.name}
                onChange={handleChange}
                placeholder="Misal: UI/UX Design"
              />
            </div>

            {formError && (
              <p className="text-sm text-red-600 mb-3">{formError}</p>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isSubmitting
                  ? "Menyimpan..."
                  : editingId
                  ? "Update"
                  : "Simpan"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Kolom Kanan: Daftar Kategori */}
      <div className="md:col-span-2">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Daftar Kategori
          </h2>

          {isLoading && <p>Memuat kategori...</p>}

          {error && <p className="text-red-600">{error}</p>}

          {!isLoading && !error && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categories.length === 0 ? (
                    <tr>
                      <td
                        colSpan="2"
                        className="px-6 py-4 text-center text-gray-500"
                      >
                        Belum ada kategori.
                      </td>
                    </tr>
                  ) : (
                    categories.map((category) => (
                      <tr key={category.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {category.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => handleEditClick(category)}
                            // Disable edit jika sedang ada proses delete di baris ini
                            disabled={deletingId === category.id}
                            className={`text-blue-600 hover:text-blue-900 ${
                              deletingId === category.id
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            Edit
                          </button>

                          {/* BUTTON HAPUS DENGAN LOADING STATE */}
                          <button
                            onClick={() => handleDelete(category.id)}
                            disabled={deletingId === category.id}
                            className={`text-red-600 hover:text-red-900 ${
                              deletingId === category.id
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            {deletingId === category.id
                              ? "Menghapus..."
                              : "Hapus"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryManagementPage;
