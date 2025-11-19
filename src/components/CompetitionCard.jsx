// src/components/CompetitionCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { formatShortDate } from "../utils/dateFormatter"; // Impor helper kita

// Ini adalah URL base dari backend Anda.
// Ganti 'http://localhost:5000' jika port Anda berbeda.
// API mengembalikan /uploads/poster.jpg, kita perlu menggabungkannya.
const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");

const CompetitionCard = ({ competition }) => {
  const {
    id,
    title,
    posterUrl,
    category,
    registrationEndDate,
    shortDescription,
  } = competition;

  // URL poster yang lengkap
  const fullPosterUrl = `${API_URL}${posterUrl}`;

  // Hitung sisa hari (Opsional, tapi keren)
  const calculateDaysLeft = () => {
    const deadline = new Date(registrationEndDate);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "Telah Berakhir";
    if (diffDays === 0) return "Hari Terakhir!";
    return `${diffDays} hari lagi`;
  };

  const daysLeft = calculateDaysLeft();

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105">
      <Link to={`/lomba/${id}`} className="block">
        {/* Poster Lomba */}
        <img
          src={fullPosterUrl}
          alt={`Poster ${title}`}
          className="w-full h-48 object-cover" //
          // Jika poster gagal load, tampilkan fallback
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://via.placeholder.com/400x300?text=Poster+Error";
          }}
        />

        {/* Konten Kartu */}
        <div className="p-4">
          {/* Kategori & Deadline */}
          <div className="flex justify-between items-center mb-2">
            <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {category.name || "Kategori"}
            </span>
            <span
              className={`text-sm font-medium ${
                daysLeft === "Hari Terakhir!"
                  ? "text-red-500 animate-pulse"
                  : "text-gray-600"
              }`}
            >
              {daysLeft}
            </span>
          </div>

          {/* Judul Lomba */}
          <h3
            className="text-lg font-bold text-gray-900 truncate mb-2"
            title={title}
          >
            {title}
          </h3>

          {/* Deskripsi Singkat */}
          <p className="text-sm text-gray-600 line-clamp-2">
            {shortDescription}
          </p>

          {/* Info Deadline Bawah */}
          <div className="border-t border-gray-100 mt-4 pt-3 text-right">
            <p className="text-xs text-gray-500">
              Deadline:{" "}
              <span className="font-medium text-red-600">
                {formatShortDate(registrationEndDate)}
              </span>
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CompetitionCard;
