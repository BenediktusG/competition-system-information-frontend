// src/components/layout/Navbar.jsx
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  // State untuk mengontrol dropdown admin
  const [isAdminDropdownOpen, setIsAdminDropdownOpen] = useState(false);

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium"
      : "text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium";

  const dropdownLinkClass =
    "block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left";

  return (
    <nav className="bg-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Link Halaman Utama */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 text-white font-bold text-lg">
              InfoLomba
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <NavLink to="/" className={navLinkClass} end>
                  Dashboard
                </NavLink>
                <NavLink to="/arsip" className={navLinkClass}>
                  Arsip Lomba
                </NavLink>

                {/* --- PERBAIKAN 1: DROPDOWN MENU --- */}
                {isAdmin && (
                  <div className="relative">
                    {/* LAYER PELINDUNG (INVISIBLE OVERLAY)
                      Hanya muncul saat dropdown terbuka. 
                      Berfungsi mendeteksi klik di luar menu untuk menutup dropdown.
                      Menggantikan onBlur yang menyebabkan bug klik ganda.
                    */}
                    {isAdminDropdownOpen && (
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsAdminDropdownOpen(false)}
                      ></div>
                    )}

                    {/* Tombol Toggle */}
                    <button
                      onClick={() =>
                        setIsAdminDropdownOpen(!isAdminDropdownOpen)
                      }
                      // onBlur dihapus agar tidak konflik dengan klik link
                      className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center relative z-20"
                    >
                      Panel Admin
                      <svg
                        className="ml-1 -mr-1 h-5 w-5 text-gray-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>

                    {/* Konten Dropdown */}
                    {isAdminDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-20">
                        <div className="py-1">
                          <Link
                            to="/admin/lomba/baru"
                            className={dropdownLinkClass}
                            onClick={() => setIsAdminDropdownOpen(false)}
                          >
                            + Buat Lomba Baru
                          </Link>
                          <Link
                            to="/admin/kategori"
                            className={dropdownLinkClass}
                            onClick={() => setIsAdminDropdownOpen(false)}
                          >
                            Manajemen Kategori
                          </Link>

                          {isSuperAdmin && (
                            <>
                              <div className="border-t border-gray-100 my-1"></div>
                              <Link
                                to="/superadmin/users"
                                className={dropdownLinkClass}
                                onClick={() => setIsAdminDropdownOpen(false)}
                              >
                                Manajemen Pengguna
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* --- AKHIR PERBAIKAN 1 --- */}
              </div>
            </div>
          </div>

          {/* --- PERBAIKAN 2: RATA TENGAH LOGOUT --- */}
          {/* Mengubah 'md:block' menjadi 'md:flex md:items-center' */}
          <div className="hidden md:flex md:items-center">
            <div className="ml-4 flex items-center md:ml-6">
              <span className="text-gray-400 mr-3 text-sm">
                Halo, {user?.name}
              </span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium shadow-sm transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
          {/* --- AKHIR PERBAIKAN 2 --- */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
