// src/components/CompetitionCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { formatShortDate } from "../utils/dateFormatter";

// URL base backend
const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");

const CompetitionCard = ({ competition, data }) => {
  const item = data || competition;

  if (!item) return null;

  const {
    id,
    title,
    posterUrl,
    category,
    registrationEndDate,
    shortDescription,
    status,
    isArchived,
  } = item;

  const fullPosterUrl = `${API_URL}${posterUrl}`;

  const calculateDaysLeft = () => {
    if (isArchived) return "Diarsipkan";

    const deadline = new Date(registrationEndDate);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "Telah Berakhir";
    if (diffDays === 0) return "Hari Terakhir!";
    return `${diffDays} hari lagi`;
  };

  const daysLeft = calculateDaysLeft();

  // [PERBAIKAN DI SINI]
  // Posisi diubah dari 'right-2' ke 'left-2' agar tidak tumpang tindih
  // dengan label author (Oleh: ...) di halaman Admin.
  const getStatusBadge = () => {
    if (isArchived) {
      return (
        <span className="absolute top-2 left-2 bg-gray-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">
          ARSIP
        </span>
      );
    }
    if (status === "PENDING") {
      return (
        <span className="absolute top-2 left-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">
          MENUNGGU REVIEW
        </span>
      );
    }
    if (status === "REJECTED") {
      return (
        <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md z-10">
          DITOLAK
        </span>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105 h-full flex flex-col relative group">
      <Link to={`/lomba/${id}`} className="flex flex-col h-full">
        <div className="relative">
          {/* Badge Status (Sekarang di Kiri Atas) */}
          {getStatusBadge()}

          <img
            src={fullPosterUrl}
            alt={`Poster ${title}`}
            className={`w-full h-48 object-cover transition-opacity duration-300 ${
              status === "PENDING" ? "opacity-80" : "opacity-100"
            }`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://via.placeholder.com/400x300?text=No+Image";
            }}
          />
        </div>

        <div className="p-4 flex flex-col flex-grow">
          <div className="flex justify-between items-center mb-2">
            <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {category?.name || "Umum"}
            </span>
            <span
              className={`text-sm font-medium ${
                daysLeft === "Hari Terakhir!"
                  ? "text-red-500 animate-pulse"
                  : daysLeft === "Telah Berakhir" || daysLeft === "Diarsipkan"
                  ? "text-gray-400"
                  : "text-gray-600"
              }`}
            >
              {daysLeft}
            </span>
          </div>

          <h3
            className="text-lg font-bold text-gray-900 truncate mb-2"
            title={title}
          >
            {title}
          </h3>

          <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-grow">
            {shortDescription}
          </p>

          <div className="border-t border-gray-100 pt-3 mt-auto text-right">
            <p className="text-xs text-gray-500">
              Deadline:{" "}
              <span
                className={`font-medium ${
                  isArchived ? "text-gray-500 line-through" : "text-red-600"
                }`}
              >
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
