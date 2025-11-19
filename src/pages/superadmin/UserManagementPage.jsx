// src/pages/superadmin/UserManagementPage.jsx
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatShortDate } from "../../utils/dateFormatter";

// Helper untuk styling badge role
const RoleBadge = ({ role }) => {
  let className = "px-2.5 py-0.5 rounded-full text-xs font-medium";
  if (role === "SUPER_ADMIN") {
    className += " bg-red-100 text-red-800";
  } else if (role === "ADMIN") {
    className += " bg-blue-100 text-blue-800";
  } else {
    className += " bg-gray-100 text-gray-800";
  }
  return <span className={className}>{role}</span>;
};

const UserManagementPage = () => {
  const { user: currentUser } = useAuth(); // Mengambil data Super Admin yg sedang login
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- 1. Fungsi Fetch Data ---
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/users");
      // Sortir agar Super Admin (diri sendiri) selalu di atas
      const sortedUsers = response.data.sort((a, b) => {
        if (a.role === "SUPER_ADMIN") return -1;
        if (b.role === "SUPER_ADMIN") return 1;
        if (a.role === "ADMIN") return -1;
        if (b.role === "ADMIN") return 1;
        return a.name.localeCompare(b.name);
      });
      setUsers(sortedUsers);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data pengguna.");
    } finally {
      setIsLoading(false);
    }
  };

  // Panggil fetchUsers saat komponen dimuat
  useEffect(() => {
    fetchUsers();
  }, []);

  // --- 2. Fungsi Aksi ---
  const handleChangeRole = async (targetUserId, newRole) => {
    // Validasi: Pastikan Super Admin tidak mengubah role dirinya sendiri
    if (targetUserId === currentUser.id) {
      alert("Anda tidak dapat mengubah role Anda sendiri.");
      return;
    }

    // Validasi: Pastikan newRole valid
    if (newRole !== "STUDENT" && newRole !== "ADMIN") {
      alert("Role tidak valid.");
      return;
    }

    const targetUser = users.find((u) => u.id === targetUserId);
    if (
      !window.confirm(
        `Yakin ingin mengubah role ${targetUser.name} dari ${targetUser.role} menjadi ${newRole}?`
      )
    ) {
      return;
    }

    try {
      // Panggil API
      await api.put(`/users/${targetUserId}/role`, { role: newRole });
      // Muat ulang data untuk menampilkan perubahan
      fetchUsers();
    } catch (err) {
      alert("Gagal mengubah role: " + (err.response?.data?.message || "Error"));
    }
  };

  // --- 3. Render Komponen ---

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">
        Manajemen Pengguna
      </h2>

      {isLoading && <p>Memuat daftar pengguna...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!isLoading && !error && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bergabung
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi (Ubah Role)
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatShortDate(user.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    {/* Tampilkan aksi HANYA jika target BUKAN Super Admin.
                      Super Admin tidak bisa di-downgrade.
                    */}
                    {user.role !== "SUPER_ADMIN" ? (
                      <>
                        {/* Tampilkan tombol "Jadikan Admin" jika dia Student */}
                        {user.role === "STUDENT" && (
                          <button
                            onClick={() => handleChangeRole(user.id, "ADMIN")}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Jadikan Admin
                          </button>
                        )}
                        {/* Tampilkan tombol "Jadikan Student" jika dia Admin */}
                        {user.role === "ADMIN" && (
                          <button
                            onClick={() => handleChangeRole(user.id, "STUDENT")}
                            className="text-yellow-600 hover:text-yellow-900"
                          >
                            Jadikan Student
                          </button>
                        )}
                      </>
                    ) : (
                      // Jika target adalah Super Admin, tampilkan teks
                      <span className="text-xs text-gray-400 italic">
                        Tidak ada aksi
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
