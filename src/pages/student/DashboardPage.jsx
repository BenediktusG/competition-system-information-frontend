// src/pages/student/DashboardPage.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import CompetitionCard from "../../components/CompetitionCard";

// (Anda bisa pindahkan LoadingSkeletonCard ke file terpisah
// misal: src/components/common/LoadingSkeletonCard.jsx)
const LoadingSkeletonCard = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-gray-300"></div>
    <div className="p-4">
      <div className="flex justify-between items-center mb-2">
        <div className="h-4 bg-gray-300 rounded w-1/3"></div>
        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
      </div>
      <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-300 rounded w-full mb-1"></div>
      <div className="h-4 bg-gray-300 rounded w-full"></div>
      <div className="border-t border-gray-100 mt-4 pt-3 text-right">
        <div className="h-4 bg-gray-300 rounded w-1/2 ml-auto"></div>
      </div>
    </div>
  </div>
);

// --- KOMPONEN BARU: PANEL FILTER ---
const FilterBar = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  sortBy,
  setSortBy,
  categories, // Daftar kategori dari API
  categoriesLoading,
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Search (Pencarian) */}
        <div>
          <label
            htmlFor="search"
            className="block text-sm font-medium text-gray-700"
          >
            Cari Judul Lomba
          </label>
          <input
            type="text"
            id="search"
            placeholder="Misal: Gemastik"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* 2. Filter Kategori */}
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700"
          >
            Filter Kategori
          </label>
          <select
            id="category"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            disabled={categoriesLoading}
          >
            <option value="">
              {categoriesLoading ? "Memuat..." : "Semua Kategori"}
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Sort (Urutkan) */}
        <div>
          <label
            htmlFor="sort"
            className="block text-sm font-medium text-gray-700"
          >
            Urutkan Berdasarkan
          </label>
          <select
            id="sort"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {/* Value ini HARUS cocok dengan API spec */}
            <option value="deadline_asc">Deadline Terdekat</option>
            <option value="created_at_desc">Terbaru Dibuat</option>
          </select>
        </div>
      </div>
    </div>
  );
};

// --- KOMPONEN UTAMA (DASHBOARD) ---
const DashboardPage = () => {
  // State untuk data
  const [competitions, setCompetitions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("deadline_asc"); // Default sort

  // State untuk Debouncing (mencegah API call di setiap ketikan)
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  // State untuk data kategori (untuk dropdown filter)
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // --- EFEK 1: Mengambil Data Kategori (hanya sekali) ---
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (err) {
        console.error("Gagal mengambil kategori:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []); // [] = Jalankan sekali saat mount

  // --- EFEK 2: Debouncing untuk Search Query ---
  useEffect(() => {
    // Set timer
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // Tunggu 500ms setelah user berhenti mengetik

    // Bersihkan timer jika user mengetik lagi
    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]); // Efek ini berjalan setiap kali 'searchQuery' berubah

  // --- EFEK 3: Mengambil Data Lomba (berjalan saat filter berubah) ---
  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Membangun query parameters
        const params = new URLSearchParams();
        if (debouncedSearchQuery) {
          // Gunakan query yang sudah di-debounce
          params.append("search", debouncedSearchQuery);
        }
        if (selectedCategory) {
          params.append("categoryId", selectedCategory);
        }
        if (sortBy) {
          params.append("sort", sortBy);
        }

        // Panggil API dengan query params
        const response = await api.get(`/competitions?${params.toString()}`);
        setCompetitions(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Gagal mengambil data lomba.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompetitions();
  }, [debouncedSearchQuery, selectedCategory, sortBy]); // Jalankan ulang jika filter ini berubah

  // --- Render Konten (Logika ini tidak berubah) ---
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
        <p className="text-gray-600">
          Tidak ada lomba yang cocok dengan kriteria pencarian Anda.
        </p>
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
    <div>
      {/* === TAMBAHKAN PANEL FILTER DI SINI === */}
      <FilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        sortBy={sortBy}
        setSortBy={setSortBy}
        categories={categories}
        categoriesLoading={categoriesLoading}
      />

      {/* Konten Halaman Dashboard */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">
            Daftar Lomba Aktif
          </h2>
          <span className="text-sm font-medium text-gray-500">
            {isLoading
              ? "Memuat..."
              : `Menampilkan ${competitions.length} lomba`}
          </span>
        </div>
        {content}
      </div>
    </div>
  );
};

export default DashboardPage;
