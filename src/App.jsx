// src/App.jsx
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Impor Halaman
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import UnauthorizedPage from "./pages/public/UnauthorizedPage";

// Halaman Student / General
import DashboardPage from "./pages/student/DashboardPage";
import ArchivePage from "./pages/student/ArchivePage";
import CompetitionDetailPage from "./pages/student/CompetitionDetail";

// Halaman Admin
import CategoryManagementPage from "./pages/admin/CategoryManagementPage";
import CompetitionFormPage from "./pages/admin/CompetitionFormPage";
import ManageCompetitionsPage from "./pages/admin/ManageCompetitionsPage"; // [BARU] Import halaman moderasi

// Halaman SuperAdmin
import UserManagementPage from "./pages/superadmin/UserManagementPage";

import Layout from "./components/layout/Layout";

// Placeholder 404
const ComingSoon = ({ title }) => (
  <div className="p-8">
    <h1 className="text-3xl font-bold">{title}</h1>
    <p>Halaman ini sedang dalam pengembangan.</p>
  </div>
);

function App() {
  return (
    <Routes>
      {/* ---------------- Rute Publik ---------------- */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* ---------------- Rute Privat (Layout Utama) ---------------- */}
      <Route element={<Layout />}>
        {/* === LEVEL 1: AKSES UMUM (STUDENT, ADMIN, SUPER_ADMIN) === */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["STUDENT", "ADMIN", "SUPER_ADMIN"]}
            />
          }
        >
          {/* Dashboard Utama (List Lomba) */}
          <Route path="/" element={<DashboardPage />} />

          {/* Halaman Arsip */}
          <Route path="/arsip" element={<ArchivePage />} />

          {/* Detail Lomba */}
          <Route path="/lomba/:id" element={<CompetitionDetailPage />} />

          {/* [BARU] Form Pengajuan Lomba 
              Dipindah ke sini agar Mahasiswa bisa akses.
              Logika form akan menyesuaikan (Ajukan vs Publish) berdasarkan role.
          */}
          <Route
            path="/competitions/create"
            element={<CompetitionFormPage />}
          />
        </Route>

        {/* === LEVEL 2: AKSES ADMIN (ADMIN, SUPER_ADMIN) === */}
        <Route
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]} />}
        >
          {/* [BARU] Halaman Kelola & Moderasi Lomba (Tab Aktif vs Pending) */}
          <Route
            path="/admin/competitions"
            element={<ManageCompetitionsPage />}
          />

          {/* Edit Lomba (Khusus Admin) 
              Kita pisahkan path edit agar konsisten.
          */}
          <Route
            path="/admin/lomba/edit/:id"
            element={<CompetitionFormPage />}
          />

          {/* Manajemen Kategori */}
          <Route path="/admin/kategori" element={<CategoryManagementPage />} />
        </Route>

        {/* === LEVEL 3: AKSES SUPER ADMIN === */}
        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route path="/superadmin/users" element={<UserManagementPage />} />
        </Route>
      </Route>

      {/* ---------------- Rute 404 (Not Found) ---------------- */}
      <Route
        path="*"
        element={<ComingSoon title="404: Halaman Tidak Ditemukan" />}
      />
    </Routes>
  );
}

export default App;
