// src/pages/student/ArchivePage.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import CompetitionCard from "../../components/CompetitionCard";

// Anda bisa mengimpor LoadingSkeletonCard dari DashboardPage
// atau membuatnya jadi komponen terpisah di src/components/common/

// (Untuk sederhana, kita copy-paste skeletonnya)
const LoadingSkeletonCard = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-gray-300"></div>
    <div className="p-4">
      <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
      <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-300 rounded w-full mb-1"></div>
    </div>
  </div>
);

const ArchivePage = () => {
  const [competitions, setCompetitions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArchivedCompetitions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        // Panggil endpoint untuk lomba ARSIP
        const response = await api.get("/competitions/archived");
        setCompetitions(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Gagal mengambil data arsip.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArchivedCompetitions();
  }, []);

  let content;

  if (isLoading) {
    content = (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <LoadingSkeletonCard key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <div className="text-center py-10 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 font-semibold">{error}</p>
      </div>
    );
  } else if (competitions.length === 0) {
    content = (
      <div className="text-center py-10 bg-gray-50 border rounded-lg">
        <p className="text-gray-600">Tidak ada lomba di dalam arsip.</p>
      </div>
    );
  } else {
    content = (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {competitions.map((competition) => (
          <CompetitionCard key={competition.id} competition={competition} />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Arsip Lomba</h2>
      <p className="text-sm text-gray-500 mb-6">
        Daftar ini berisi lomba yang telah diarsip manual oleh admin atau telah
        melewati batas tanggal pendaftaran.
      </p>
      {content}
    </div>
  );
};

export default ArchivePage;
