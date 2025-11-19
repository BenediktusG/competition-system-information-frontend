// src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // <-- Dimulai dari true

  const checkAuthStatus = async () => {
    // Pastikan isLoading true di awal pengecekan
    // (Meskipun sudah default, ini untuk keamanan)
    setIsLoading(true);
    try {
      const response = await api.get("/auth/me");

      // Jika request berhasil (status 200)
      console.log(response.data);
      setUser(response.data);
      setIsAuthenticated(true);
    } catch (error) {
      // Jika error (misal: 401, 500, atau network error)
      setUser(null);
      setIsAuthenticated(false);
      console.error(
        "Auth check failed:",
        error.response?.data?.message || error.message
      );
    } finally {
      // --- INI BAGIAN TERPENTING ---
      // Apapun yang terjadi (try atau catch),
      // set isLoading ke false setelah selesai.
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Panggil fungsi ini saat aplikasi pertama kali dimuat
    checkAuthStatus();
  }, []);

  // ... (sisa fungsi login, register, logout)
  const login = async (email, password) => {
    // ... (logic login) ...
    // Pastikan login juga set isLoading(false) di finally
    setIsLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      setUser(response.data);
      setIsAuthenticated(true);
      setIsLoading(false); // Set false setelah berhasil
      return { success: true };
    } catch (error) {
      setIsLoading(false); // Set false jika gagal
      return {
        success: false,
        message: error.response?.data?.message || "Login gagal",
      };
    }
    // Tidak perlu finally jika sudah ada di try/catch
  };

  // (Sama untuk register dan logout, pastikan isLoading di-manage)

  const register = async (name, email, password) => {
    setIsLoading(true);
    try {
      await api.post("/auth/register", { name, email, password });
      // Setelah register, langsung login
      // Fungsi login sudah mengatur isLoading
      const loginResult = await login(email, password);
      return loginResult;
    } catch (error) {
      setIsLoading(false); // Pastikan set false jika register gagal
      return {
        success: false,
        message: error.response?.data?.message || "Registrasi gagal",
      };
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      // Selalu bersihkan state dan set loading false
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
  };

  // Kita tidak merender children jika sedang loading
  // Ini adalah alternatif selain di ProtectedRoute
  // Tapi untuk sekarang, kita biarkan ProtectedRoute menanganinya

  // return (
  //   <AuthContext.Provider value={value}>
  //     {isLoading ? <LoadingComponent /> : children}
  //   </AuthContext.Provider>
  // );

  // Tetap gunakan ini agar ProtectedRoute bekerja
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
