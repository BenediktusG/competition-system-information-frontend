// src/pages/public/UnauthorizedPage.jsx
import React from "react";
import { Link } from "react-router-dom";

const UnauthorizedPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-4">
      <h1 className="text-4xl font-bold text-red-600 mb-4">
        Akses Ditolak (403 Forbidden)
      </h1>
      <p className="text-lg text-gray-700 mb-6">
        Maaf, Anda tidak memiliki izin untuk mengakses halaman ini.
      </p>
      <Link
        to="/"
        className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 font-medium"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
};

export default UnauthorizedPage;
