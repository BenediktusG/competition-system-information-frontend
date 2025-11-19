// src/pages/admin/CompetitionFormPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

// URL base backend (untuk preview gambar)
const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");

// --- Helper class string untuk styling input yang konsisten ---
const inputClassName =
  "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm";

const CompetitionFormPage = () => {
  const { id } = useParams(); // Mengambil 'id' dari URL
  const navigate = useNavigate();
  const isEditMode = Boolean(id); // Cek apakah ini mode edit atau buat baru

  // State untuk semua field form
  const [formData, setFormData] = useState({
    title: "",
    shortDescription: "",
    fullDescription: "",
    organizer: "",
    registrationStartDate: "",
    registrationEndDate: "",
    eventDate: "",
    registrationLink: "",
    contactPerson: "",
    registrationFee: "",
    categoryId: "",
  });

  // State terpisah untuk file poster
  const [posterFile, setPosterFile] = useState(null); // Untuk file baru
  const [posterPreview, setPosterPreview] = useState(null); // Untuk preview URL

  // State untuk data pendukung (kategori)
  const [categories, setCategories] = useState([]);

  // State untuk loading & error
  const [isLoadingData, setIsLoadingData] = useState(isEditMode); // Loading jika mode edit
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // --- 1. Fetch Data (Kategori & Data Lomba jika Edit) ---

  // Ambil daftar kategori untuk dropdown
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (err) {
        console.error("Gagal mengambil kategori:", err);
        setError("Gagal memuat kategori. Pastikan Anda login.");
      }
    };
    fetchCategories();
  }, []);

  // Ambil data lomba jika ini adalah mode edit
  useEffect(() => {
    if (isEditMode) {
      const fetchCompetition = async () => {
        try {
          setIsLoadingData(true);
          const response = await api.get(`/competitions/${id}`);
          const data = response.data;

          // Format tanggal agar sesuai dengan input type="datetime-local"
          // Format ISO 8601 (YYYY-MM-DDTHH:mm)
          const formatToDateTimeLocal = (iso) =>
            iso ? new Date(iso).toISOString().slice(0, 16) : "";

          setFormData({
            title: data.title,
            shortDescription: data.shortDescription,
            fullDescription: data.fullDescription,
            organizer: data.organizer,
            registrationStartDate: formatToDateTimeLocal(
              data.registrationStartDate
            ),
            registrationEndDate: formatToDateTimeLocal(
              data.registrationEndDate
            ),
            eventDate: formatToDateTimeLocal(data.eventDate),
            registrationLink: data.registrationLink,
            contactPerson: data.contactPerson,
            registrationFee: data.registrationFee || "",
            categoryId: data.categoryId,
          });
          // Set preview gambar dari poster yang ada
          setPosterPreview(`${API_URL}${data.posterUrl}`);
        } catch (err) {
          setError("Gagal memuat data lomba.");
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchCompetition();
    }
  }, [id, isEditMode]);

  // --- 2. Form Handlers ---

  // Menangani perubahan input teks/select
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menangani perubahan file poster
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPosterFile(file); // Simpan file-nya
      setPosterPreview(URL.createObjectURL(file)); // Buat preview lokal
    }
  };

  // Menangani submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // 1. Buat objek FormData (wajib untuk upload file)
    const submissionData = new FormData();

    // 2. Append semua data teks
    Object.keys(formData).forEach((key) => {
      // Ubah tanggal kembali ke format ISO (UTC) sebelum kirim
      if (
        ["registrationStartDate", "registrationEndDate", "eventDate"].includes(
          key
        )
      ) {
        submissionData.append(key, new Date(formData[key]).toISOString());
      } else {
        submissionData.append(key, formData[key]);
      }
    });

    // 3. Append file poster HANYA JIKA file baru dipilih
    if (posterFile) {
      submissionData.append("poster", posterFile);
    }

    // 4. Logika API call (POST atau PUT)
    try {
      if (isEditMode) {
        // Mode Edit: Gunakan PUT
        await api.put(`/competitions/${id}`, submissionData);
      } else {
        // Mode Buat Baru: Gunakan POST
        await api.post("/competitions", submissionData);
      }

      // Jika berhasil, arahkan ke dashboard
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Terjadi kesalahan. Periksa kembali semua field."
      );
      window.scrollTo(0, 0); // Scroll ke atas untuk lihat error
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- 3. Render ---

  if (isLoadingData) {
    return <div className="text-center p-10">Memuat data lomba...</div>;
  }

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">
        {isEditMode ? "Edit Lomba" : "Buat Lomba Baru"}
      </h2>

      {error && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4"
          role="alert"
        >
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Kolom Kiri: Info Teks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Judul Lomba */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700"
              >
                Judul Lomba
              </label>
              <input
                type="text"
                name="title"
                id="title"
                required
                className={inputClassName}
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>

            {/* Kategori */}
            <div>
              <label
                htmlFor="categoryId"
                className="block text-sm font-medium text-gray-700"
              >
                Kategori
              </label>
              <select
                name="categoryId"
                id="categoryId"
                required
                className={inputClassName}
                value={formData.categoryId}
                onChange={handleInputChange}
                disabled={categories.length === 0}
              >
                <option value="">
                  {categories.length === 0
                    ? "Memuat..."
                    : "-- Pilih Kategori --"}
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Deskripsi Singkat */}
            <div>
              <label
                htmlFor="shortDescription"
                className="block text-sm font-medium text-gray-700"
              >
                Deskripsi Singkat (untuk kartu)
              </label>
              <textarea
                name="shortDescription"
                id="shortDescription"
                rows="3"
                required
                className={inputClassName}
                value={formData.shortDescription}
                onChange={handleInputChange}
              ></textarea>
            </div>

            {/* Deskripsi Lengkap */}
            <div>
              <label
                htmlFor="fullDescription"
                className="block text-sm font-medium text-gray-700"
              >
                Deskripsi Lengkap (mendukung enter untuk paragraf)
              </label>
              <textarea
                name="fullDescription"
                id="fullDescription"
                rows="8"
                required
                className={inputClassName}
                value={formData.fullDescription}
                onChange={handleInputChange}
              ></textarea>
            </div>

            <h3 className="text-xl font-semibold text-gray-700 pt-4 border-b">
              Detail Logistik
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Penyelenggara */}
              <div>
                <label
                  htmlFor="organizer"
                  className="block text-sm font-medium text-gray-700"
                >
                  Penyelenggara
                </label>
                <input
                  type="text"
                  name="organizer"
                  id="organizer"
                  required
                  className={inputClassName}
                  value={formData.organizer}
                  onChange={handleInputChange}
                />
              </div>

              {/* Biaya Pendaftaran */}
              <div>
                <label
                  htmlFor="registrationFee"
                  className="block text-sm font-medium text-gray-700"
                >
                  Biaya Pendaftaran (isi "Gratis" jika gratis)
                </label>
                <input
                  type="text"
                  name="registrationFee"
                  id="registrationFee"
                  placeholder="Gratis"
                  className={inputClassName}
                  value={formData.registrationFee}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Link Pendaftaran */}
              <div>
                <label
                  htmlFor="registrationLink"
                  className="block text-sm font-medium text-gray-700"
                >
                  Link Pendaftaran (URL)
                </label>
                <input
                  type="url"
                  name="registrationLink"
                  id="registrationLink"
                  placeholder="https://..."
                  required
                  className={inputClassName}
                  value={formData.registrationLink}
                  onChange={handleInputChange}
                />
              </div>

              {/* Narahubung */}
              <div>
                <label
                  htmlFor="contactPerson"
                  className="block text-sm font-medium text-gray-700"
                >
                  Narahubung (WA/Line)
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  id="contactPerson"
                  required
                  className={inputClassName}
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Tanggal & Poster */}
          <div className="lg:col-span-1 space-y-6">
            {/* Poster */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Poster Lomba
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {/* Tampilkan preview */}
                  {posterPreview ? (
                    <img
                      src={posterPreview}
                      alt="Preview Poster"
                      className="mx-auto h-48 w-auto object-contain rounded"
                    />
                  ) : (
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"
                    >
                      <span>Upload file</span>
                      <input
                        id="file-upload"
                        name="poster"
                        type="file"
                        className="sr-only"
                        accept="image/png, image/jpeg"
                        onChange={handleFileChange}
                        // 'required' dihapus saat edit mode, karena poster mungkin sudah ada
                        required={!isEditMode}
                      />
                    </label>
                    <p className="pl-1">atau drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG (Maks 5MB)</p>
                  {isEditMode && !posterFile && (
                    <p className="text-xs text-blue-500">
                      Biarkan kosong jika tidak ingin mengganti poster.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-700 pt-4 border-b">
              Tanggal Penting
            </h3>

            {/* Tgl Mulai Daftar */}
            <div>
              <label
                htmlFor="registrationStartDate"
                className="block text-sm font-medium text-gray-700"
              >
                Pendaftaran Dibuka
              </label>
              <input
                type="datetime-local"
                name="registrationStartDate"
                id="registrationStartDate"
                required
                className={inputClassName}
                value={formData.registrationStartDate}
                onChange={handleInputChange}
              />
            </div>

            {/* Tgl Selesai Daftar (Deadline) */}
            <div>
              <label
                htmlFor="registrationEndDate"
                className="block text-sm font-medium text-gray-700"
              >
                Deadline Pendaftaran
              </label>
              <input
                type="datetime-local"
                name="registrationEndDate"
                id="registrationEndDate"
                required
                className={inputClassName}
                value={formData.registrationEndDate}
                onChange={handleInputChange}
              />
            </div>

            {/* Tgl Acara */}
            <div>
              <label
                htmlFor="eventDate"
                className="block text-sm font-medium text-gray-700"
              >
                Tanggal Acara
              </label>
              <input
                type="datetime-local"
                name="eventDate"
                id="eventDate"
                required
                className={inputClassName}
                value={formData.eventDate}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="pt-6 border-t border-gray-200 text-right">
          <button
            type="button"
            onClick={() => navigate("/")} // Tombol Batal
            className="bg-gray-100 text-gray-700 py-2 px-4 rounded-md shadow-sm hover:bg-gray-200 mr-3"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white py-2 px-6 rounded-md shadow-sm hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isSubmitting
              ? "Menyimpan..."
              : isEditMode
              ? "Update Lomba"
              : "Publikasikan Lomba"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompetitionFormPage;
