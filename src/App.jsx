// src/App.jsx
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Impor Halaman (Kita akan buat beberapa sekarang)
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import DashboardPage from "./pages/student/DashboardPage"; // Halaman utama (protected)
import UnauthorizedPage from "./pages/public/UnauthorizedPage"; // <-- Impor baru
import ArchivePage from "./pages/student/ArchivePage"; // <-- Impor baru
import CompetitionDetailPage from "./pages/student/CompetitionDetail";
import CategoryManagementPage from "./pages/admin/CategoryManagementPage";
import CompetitionFormPage from "./pages/admin/CompetitionFormPage";
import UserManagementPage from "./pages/superadmin/UserManagementPage";
import Layout from "./components/layout/Layout";
// (Nanti kita akan tambahkan halaman lain di sini)
// import ArchivePage from "./pages/student/ArchivePage";
// import CompetitionDetailPage from "./pages/student/CompetitionDetailPage";
// import CompetitionFormPage from "./pages/admin/CompetitionFormPage";
// import CategoryManagementPage from "./pages/admin/CategoryManagementPage";
// import UserManagementPage from "./pages/superadmin/UserManagementPage";

// Placeholder sederhana untuk halaman yang belum dibuat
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
      {/* ---------------- Rute Privat (Minimal STUDENT) ---------------- */}
      <Route element={<Layout />}>
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["STUDENT", "ADMIN", "SUPER_ADMIN"]}
            />
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/arsip" element={<ArchivePage />} />{" "}
          {/* <-- Ganti ini */}
          <Route
            path="/lomba/:id"
            element={<CompetitionDetailPage />} // <-- Ganti ini
          />
        </Route>

        {/* ---------------- Rute Admin ---------------- */}
        <Route
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]} />}
        >
          <Route path="/admin/lomba/baru" element={<CompetitionFormPage />} />
          <Route
            path="/admin/lomba/edit/:id"
            element={<CompetitionFormPage />}
          />
          <Route path="/admin/kategori" element={<CategoryManagementPage />} />
        </Route>

        {/* ---------------- Rute Super Admin ---------------- */}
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
