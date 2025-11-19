// src/components/ProtectedRoute.jsx
import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet, useLocation } from "react-router-dom";

// Komponen loading (bisa diganti spinner lagi nanti)
const LoadingComponent = () => (
  <div className="flex justify-center items-center h-screen bg-gray-100">
    <h1 className="text-2xl font-bold text-blue-600">Memuat Halaman...</h1>
  </div>
);

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // 1. Tampilkan loading jika AuthContext sedang bekerja
  if (isLoading) {
    return <LoadingComponent />;
  }

  // 2. Jika tidak loading DAN tidak auth, redirect ke login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. --- PERBAIKAN UTAMA ADA DI SINI ---
  // Jika auth, tapi objek user belum siap, tetap tampilkan loading
  // (Ini mencegah crash 'user.role' jika user masih null)
  if (!user) {
    console.warn("ProtectedRoute: Autentikasi berhasil, menunggu data user...");
    return <LoadingComponent />;
  }

  // 4. Jika user ada, baru cek role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Pengguna tidak punya izin, tendang ke halaman utama
    console.warn(`Akses ditolak: Role '${user.role}' tidak diizinkan.`);
    return <Navigate to="/unauthorized" replace />;
  }

  // 5. Jika lolos semua: tampilkan halaman
  return <Outlet />;
};

export default ProtectedRoute;
