// src/pages/student/CompetitionDetailPage.jsx
import React, { useState, useEffect } from "react";
import {
  useParams,
  Link,
  useNavigate, // <-- Impor useNavigate
} from "react-router-dom";
import api from "../../services/api";
import { formatDate } from "../../utils/dateFormatter";
import { useAuth } from "../../context/AuthContext"; // <-- Impor useAuth

// URL base backend (untuk gambar)
const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");

// Komponen InfoBox kecil
const InfoItem = ({ label, value }) => (
  <div className="mb-3">
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="text-base font-semibold text-gray-900">{value}</dd>
  </div>
);

// Komponen Loading
const LoadingDetail = () => (
  // ... (Komponen LoadingDetail tidak berubah, bisa di-skip)
  <div className="bg-white shadow-md rounded-lg p-6 md:p-8 animate-pulse">
    <div className="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
    <div className="md:flex md:gap-8">
      <div className="md:w-1/3">
        <div className="w-full h-80 bg-gray-300 rounded-lg"></div>
        <div className="h-10 bg-blue-500 rounded-md mt-6"></div>
      </div>
      <div className="md:w-2/3 mt-6 md:mt-0">
        <div className="h-9 bg-gray-300 rounded w-3/4 mb-3"></div>
        <div className="h-5 bg-gray-300 rounded w-1/3 mb-6"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-300 rounded w-full"></div>
          <div className="h-4 bg-gray-300 rounded w-full"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
        </div>
      </div>
    </div>
  </div>
);

const CompetitionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate(); // <-- Tambahkan navigate
  const { user } = useAuth(); // <-- Dapatkan data user
  const [competition, setCompetition] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State baru untuk loading aksi admin
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Cek apakah user adalah Admin/Super Admin
  const isAdmin =
    user && (user.role === "ADMIN" || user.role === "SUPER_ADMIN");

  // Fetch data lomba (tidak berubah)
  useEffect(() => {
    const fetchCompetition = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await api.get(`/competitions/${id}`);
        setCompetition(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Lomba tidak ditemukan.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompetition();
  }, [id]);

  // --- FUNGSI AKSI ADMIN BARU ---

  // 1. Fungsi Arsip
  const handleArchive = async () => {
    if (!window.confirm("Yakin ingin mengarsipkan lomba ini?")) return;

    setIsActionLoading(true);
    try {
      await api.post(`/competitions/${id}/archive`);
      alert("Lomba berhasil diarsipkan.");
      navigate("/arsip"); // Arahkan ke halaman arsip
    } catch (err) {
      alert("Gagal mengarsipkan: " + (err.response?.data?.message || "Error"));
    } finally {
      setIsActionLoading(false);
    }
  };

  // 2. Fungsi Hapus
  const handleDelete = async () => {
    if (
      !window.confirm(
        "YAKIN INGIN MENGHAPUS LOMBA INI SECARA PERMANEN? Tindakan ini tidak dapat dibatalkan."
      )
    )
      return;

    setIsActionLoading(true);
    try {
      await api.delete(`/competitions/${id}`);
      alert("Lomba berhasil dihapus.");
      navigate("/"); // Arahkan kembali ke dashboard
    } catch (err) {
      alert("Gagal menghapus: " + (err.response?.data?.message || "Error"));
    } finally {
      setIsActionLoading(false);
    }
  };

  // --- RENDER ---

  if (isLoading) {
    return <LoadingDetail />;
  }

  if (error) {
    // ... (Error handling tidak berubah)
    return (
      <div className="text-center py-10 bg-white shadow-md rounded-lg">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Terjadi Kesalahan
        </h2>
        <p className="text-gray-700">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  if (!competition) {
    return null;
  }

  const fullPosterUrl = `${API_URL}${competition.posterUrl}`;

  return (
    <div className="bg-white shadow-md rounded-lg p-6 md:p-8">
      {/* ... (Tombol Kembali tidak berubah) ... */}
      <Link
        to={competition.isArchived ? "/arsip" : "/"} // Kembali ke arsip jika dari arsip
        className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 mb-4"
      >
        &larr; Kembali ke Daftar Lomba
      </Link>

      <div className="md:flex md:gap-8">
        {/* === KOLOM KIRI (Poster & Info) === */}
        <div className="md:w-1/3">
          {/* ... (Gambar Poster tidak berubah) ... */}
          <img
            src={fullPosterUrl}
            alt={`Poster ${competition.title}`}
            className="w-full h-auto rounded-lg shadow-lg"
          />

          {/* ... (Tombol Registrasi tidak berubah) ... */}
          <a
            href={competition.registrationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-blue-600 text-white font-bold py-3 px-4 rounded-lg mt-6 hover:bg-blue-700 transition-colors duration-300"
          >
            Kunjungi Link Pendaftaran
          </a>

          {/* ... (Info Box tidak berubah) ... */}
          <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <dl>
              <InfoItem label="Penyelenggara" value={competition.organizer} />
              <InfoItem
                label="Biaya Pendaftaran"
                value={competition.registrationFee || "Gratis"}
              />
              <InfoItem label="Narahubung" value={competition.contactPerson} />
            </dl>
          </div>

          {/* === KOTAK AKSI ADMIN (BARU) === */}
          {isAdmin && (
            <div className="mt-6 bg-yellow-50 p-4 rounded-lg border border-yellow-300">
              <h4 className="text-lg font-bold text-yellow-900 mb-3">
                Panel Aksi Admin
              </h4>
              <div className="flex flex-col gap-3">
                {/* 1. Tombol Edit */}
                <Link
                  to={`/admin/lomba/edit/${id}`}
                  className="block w-full text-center bg-blue-600 text-white font-medium py-2 px-4 rounded-md hover:bg-blue-700"
                >
                  Edit Lomba Ini
                </Link>

                {/* 2. Tombol Arsip (Hanya muncul jika lomba BELUM diarsip) */}
                {!competition.isArchived && (
                  <button
                    onClick={handleArchive}
                    disabled={isActionLoading}
                    className="w-full bg-yellow-500 text-white font-medium py-2 px-4 rounded-md hover:bg-yellow-600 disabled:bg-gray-400"
                  >
                    {isActionLoading ? "Loading..." : "Arsipkan Lomba"}
                  </button>
                )}

                {/* 3. Tombol Hapus */}
                <button
                  onClick={handleDelete}
                  disabled={isActionLoading}
                  className="w-full bg-red-600 text-white font-medium py-2 px-4 rounded-md hover:bg-red-700 disabled:bg-gray-400"
                >
                  {isActionLoading ? "Loading..." : "Hapus Permanen"}
                </button>
              </div>
            </div>
          )}
          {/* === AKHIR KOTAK AKSI ADMIN === */}
        </div>

        {/* === KOLOM KANAN (Detail) === */}
        <div className="md:w-2/3 mt-6 md:mt-0">
          {/* ... (Semua konten di kolom kanan tidak berubah) ... */}
          <span className="inline-block bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full mb-2">
            {competition.category.name}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {competition.title}
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 border-y border-gray-200 py-4">
            <InfoItem
              label="Pendaftaran Dibuka"
              value={formatDate(competition.registrationStartDate)}
            />
            <InfoItem
              label="Deadline Pendaftaran"
              value={formatDate(competition.registrationEndDate)}
            />
            <InfoItem
              label="Tanggal Acara"
              value={formatDate(competition.eventDate)}
            />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">
            Deskripsi Lengkap
          </h2>
          <div
            className="prose prose-blue max-w-none text-gray-700"
            dangerouslySetInnerHTML={{
              __html: competition.fullDescription.replace(/\n/g, "<br />"),
            }}
          />
          <h2 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
            Deskripsi Singkat
          </h2>
          <p className="text-gray-700 italic">{competition.shortDescription}</p>
        </div>
      </div>
    </div>
  );
};

export default CompetitionDetailPage;
