// src/pages/admin/CompetitionFormPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { format, parseISO } from "date-fns";
import { useAuth } from "../../context/AuthContext"; // [BARU] Import Auth Context

// URL base backend
const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");

const inputClassName =
  "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm";

const CompetitionFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // [BARU] Ambil data user login
  const isEditMode = Boolean(id);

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

  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Helper Format Tanggal
  const formatDateForInput = (isoString) => {
    if (!isoString) return "";
    try {
      return format(parseISO(isoString), "yyyy-MM-dd'T'HH:mm");
    } catch {
      return "";
    }
  };

  // 1. Fetch Data
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch {
        setError("Gagal memuat kategori.");
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (isEditMode) {
      const fetchCompetition = async () => {
        try {
          setIsLoadingData(true);
          const response = await api.get(`/competitions/${id}`);
          const data = response.data;

          setFormData({
            title: data.title,
            shortDescription: data.shortDescription,
            fullDescription: data.fullDescription,
            organizer: data.organizer,
            registrationStartDate: formatDateForInput(
              data.registrationStartDate
            ),
            registrationEndDate: formatDateForInput(data.registrationEndDate),
            eventDate: formatDateForInput(data.eventDate),
            registrationLink: data.registrationLink,
            contactPerson: data.contactPerson,
            registrationFee: data.registrationFee || "",
            categoryId: data.categoryId,
          });

          if (data.posterUrl) {
            setPosterPreview(`${API_URL}${data.posterUrl}`);
          }
        } catch {
          setError("Gagal memuat data lomba.");
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchCompetition();
    }
  }, [id, isEditMode]);

  // 2. Form Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPosterFile(file);
      setPosterPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const submissionData = new FormData();
    Object.keys(formData).forEach((key) => {
      const value = formData[key];
      if (
        ["registrationStartDate", "registrationEndDate", "eventDate"].includes(
          key
        ) &&
        value
      ) {
        submissionData.append(key, new Date(value).toISOString());
      } else {
        submissionData.append(key, value);
      }
    });

    if (posterFile) {
      submissionData.append("poster", posterFile);
    }

    try {
      if (isEditMode) {
        // --- LOGIC EDIT (ADMIN ONLY) ---
        await api.put(`/competitions/${id}`, submissionData);
        alert("Perubahan berhasil disimpan.");
        navigate("/admin/competitions"); // Redirect ke Admin Dashboard
      } else {
        // --- LOGIC CREATE (STUDENT / ADMIN) ---
        await api.post("/competitions", submissionData);

        // [BARU] Logika Feedback & Redirect Berdasarkan Role
        if (user && user.role === "STUDENT") {
          // Feedback untuk mahasiswa
          alert(
            "Lomba berhasil diajukan! Info Anda akan direview oleh Admin sebelum ditampilkan."
          );
          navigate("/"); // Redirect ke Home
        } else {
          // Feedback untuk Admin
          alert("Lomba berhasil dipublikasikan.");
          navigate("/admin/competitions"); // Redirect ke Dashboard Admin
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Terjadi kesalahan. Periksa kembali input Anda."
      );
      window.scrollTo(0, 0);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Render Setup
  if (isLoadingData) return <div className="text-center p-10">Memuat...</div>;

  // [BARU] Tentukan Judul Halaman dinamis
  const pageTitle = isEditMode
    ? "Edit Lomba"
    : user?.role === "STUDENT"
    ? "Ajukan Info Lomba"
    : "Buat Lomba Baru";

  // [BARU] Tentukan Label Tombol dinamis
  const submitButtonLabel = isSubmitting
    ? "Memproses..."
    : isEditMode
    ? "Simpan Perubahan"
    : user?.role === "STUDENT"
    ? "Ajukan Lomba"
    : "Publikasikan Lomba";

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">
        {pageTitle}
      </h2>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* === BAGIAN 1: INFORMASI UTAMA === */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Judul Lomba
              </label>
              <input
                type="text"
                name="title"
                required
                className={inputClassName}
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Kategori
              </label>
              <select
                name="categoryId"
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
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Deskripsi Singkat (Max 200 karakter)
              </label>
              <textarea
                name="shortDescription"
                rows="3"
                required
                maxLength={255}
                className={inputClassName}
                value={formData.shortDescription}
                onChange={handleInputChange}
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Deskripsi Lengkap
              </label>
              <textarea
                name="fullDescription"
                rows="8"
                required
                className={inputClassName}
                value={formData.fullDescription}
                onChange={handleInputChange}
              ></textarea>
            </div>
          </div>

          <div className="lg:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Poster Lomba
            </label>
            <div
              className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md ${
                posterPreview ? "border-blue-300 bg-blue-50" : "border-gray-300"
              }`}
            >
              <div className="space-y-1 text-center">
                {posterPreview ? (
                  <div className="relative group">
                    <img
                      src={posterPreview}
                      alt="Preview"
                      className="mx-auto h-64 w-auto object-contain rounded shadow-sm"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Klik tombol di bawah untuk mengganti
                    </p>
                  </div>
                ) : (
                  <div className="text-gray-400">
                    <svg
                      className="mx-auto h-12 w-12"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
                <div className="flex text-sm text-gray-600 justify-center mt-2">
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer text-blue-600 hover:text-blue-500"
                  >
                    <span>{posterPreview ? "Ganti File" : "Upload File"}</span>
                    <input
                      id="file-upload"
                      name="poster"
                      type="file"
                      className="sr-only"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleFileChange}
                      required={!isEditMode && !posterPreview}
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  PNG, JPG (Maks 5MB)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 my-6"></div>

        {/* === BAGIAN 3: DETAIL PELAKSANAAN === */}
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Detail Pelaksanaan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Penyelenggara
            </label>
            <input
              type="text"
              name="organizer"
              required
              className={inputClassName}
              value={formData.organizer}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Biaya Pendaftaran
            </label>
            <input
              type="text"
              name="registrationFee"
              className={inputClassName}
              value={formData.registrationFee}
              onChange={handleInputChange}
              placeholder='Contoh: "Gratis" atau "Rp 50.000"'
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Link Pendaftaran External
            </label>
            <input
              type="url"
              name="registrationLink"
              required
              className={inputClassName}
              value={formData.registrationLink}
              onChange={handleInputChange}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Narahubung (Contact Person)
            </label>
            <input
              type="text"
              name="contactPerson"
              required
              className={inputClassName}
              value={formData.contactPerson}
              onChange={handleInputChange}
              placeholder="Contoh: Budi (0812...)"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Pendaftaran Dibuka
            </label>
            <input
              type="datetime-local"
              name="registrationStartDate"
              required
              className={inputClassName}
              value={formData.registrationStartDate}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Deadline Pendaftaran
            </label>
            <input
              type="datetime-local"
              name="registrationEndDate"
              required
              className={inputClassName}
              value={formData.registrationEndDate}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tanggal Acara
            </label>
            <input
              type="datetime-local"
              name="eventDate"
              required
              className={inputClassName}
              value={formData.eventDate}
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="pt-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)} // [MODIFIED] Navigate back lebih fleksibel
            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed
              ${
                user?.role === "STUDENT" && !isEditMode
                  ? "bg-green-600 hover:bg-green-700 focus:ring-green-500" // Warna Hijau untuk Student
                  : "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500" // Warna Biru untuk Admin
              }`}
          >
            {submitButtonLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompetitionFormPage;
