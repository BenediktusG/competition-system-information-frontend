// File: src/pages/admin/ManageCompetitionsPage.jsx

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api"; // Pastikan path ini sesuai
import CompetitionCard from "../../components/CompetitionCard"; // Reuse komponen kartu Anda

const ManageCompetitionsPage = () => {
  // State untuk Tab & Data
  const [activeTab, setActiveTab] = useState("active"); // 'active' | 'pending'
  const [competitions, setCompetitions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- 1. Fetch Data ---
  const fetchCompetitions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let response;

      if (activeTab === "pending") {
        // Panggil endpoint baru: GET /competitions/admin/pending
        // Pastikan Anda sudah menambahkan fungsi getPendingCompetitions di api.js
        response = await api.getPendingCompetitions();
      } else {
        // Panggil endpoint lama: GET /competitions (Active)
        response = await api.getActiveCompetitions({ sort: "created_at_desc" });
      }

      setCompetitions(response.data || response); // Handle format response axios/data
    } catch (err) {
      console.error("Gagal mengambil data:", err);
      setError("Gagal memuat daftar lomba.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch ulang setiap kali tab berubah
  useEffect(() => {
    fetchCompetitions();
  }, [activeTab]);

  // --- 2. Action Handlers (Approve/Reject/Delete) ---

  const handleStatusUpdate = async (id, status, competitionTitle) => {
    const actionText = status === "ACCEPTED" ? "menyetujui" : "menolak";

    if (
      !window.confirm(
        `Apakah Anda yakin ingin ${actionText} lomba "${competitionTitle}"?`
      )
    ) {
      return;
    }

    try {
      // Panggil endpoint baru: PUT /competitions/:id/status
      // Pastikan fungsi updateCompetitionStatus ada di api.js
      await api.updateCompetitionStatus(id, status);

      alert(`Berhasil ${actionText} lomba.`);
      fetchCompetitions(); // Refresh list agar data pindah tab/hilang
    } catch (err) {
      alert(
        "Gagal memproses aksi: " + (err.response?.data?.message || err.message)
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus lomba ini secara permanen?"))
      return;
    try {
      await api.deleteCompetition(id);
      fetchCompetitions();
    } catch {
      alert("Gagal menghapus lomba.");
    }
  };

  // --- 3. Render Helper ---

  // Render Loading
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Lomba</h1>

        {/* Tombol Buat Lomba (Shortcut Admin) */}
        <Link
          to="/competitions/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium"
        >
          + Buat Lomba Baru
        </Link>
      </div>

      {/* --- TAB NAVIGATION --- */}
      <div className="flex space-x-1 border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("active")}
          className={`py-2 px-4 text-sm font-medium focus:outline-none border-b-2 transition-colors duration-200 ${
            activeTab === "active"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Lomba Aktif (Published)
        </button>
        <button
          onClick={() => setActiveTab("pending")}
          className={`py-2 px-4 text-sm font-medium focus:outline-none border-b-2 transition-colors duration-200 ${
            activeTab === "pending"
              ? "border-yellow-500 text-yellow-600"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Menunggu Persetujuan
          {/* Badge Counter (Opsional - jika API support count) */}
          {/* <span className="ml-2 bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">3</span> */}
        </button>
      </div>

      {/* --- CONTENT AREA --- */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-md mb-4 border-l-4 border-red-500">
          {error}
        </div>
      )}

      {competitions.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500">
            Tidak ada lomba di tab "
            {activeTab === "active" ? "Lomba Aktif" : "Menunggu Persetujuan"}".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {competitions.map((comp) => (
            <div
              key={comp.id}
              className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden relative group"
            >
              {/* Reuse Component Card (Tampilan visual) */}
              <div className="flex-grow">
                <CompetitionCard data={comp} />
              </div>

              {/* --- ACTION BUTTONS (Overlay or Footer) --- */}
              <div className="p-3 bg-gray-50 border-t border-gray-100 flex gap-2">
                {activeTab === "pending" ? (
                  // Tombol untuk Tab Pending (Approve/Reject)
                  <>
                    <button
                      onClick={() =>
                        handleStatusUpdate(comp.id, "ACCEPTED", comp.title)
                      }
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded text-sm font-medium transition"
                    >
                      ✓ Setujui
                    </button>
                    <button
                      onClick={() =>
                        handleStatusUpdate(comp.id, "REJECTED", comp.title)
                      }
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded text-sm font-medium transition"
                    >
                      ✕ Tolak
                    </button>
                  </>
                ) : (
                  // Tombol untuk Tab Active (Edit/Delete/Archive)
                  <>
                    <Link
                      to={`/competitions/edit/${comp.id}`} // Sesuaikan route edit Anda
                      className="flex-1 bg-white border border-gray-300 text-gray-700 py-1.5 rounded text-sm font-medium hover:bg-gray-50 text-center"
                    >
                      Edit
                    </Link>
                    <Link
                      onClick={() => handleDelete(comp.id)}
                      className="flex-1 bg-white border border-red-200 text-red-600 py-1.5 rounded text-sm font-medium hover:bg-red-50 text-center"
                    >
                      Hapus
                    </Link>
                    {/* Opsional: Tombol Arsip */}
                  </>
                )}
              </div>

              {/* Indikator Pengaju (Khusus Pending) */}
              {activeTab === "pending" && comp.author && (
                <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded shadow-sm opacity-90">
                  Oleh: {comp.author.name}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageCompetitionsPage;
