"use client";
import React from "react";
import { useAuth } from "../context/AuthContext";
import Image from "next/image";
import Swal from "sweetalert2";
import Stelker from "../assets/images/SmkTelkomTransparan.png";
import OvalAtas from "../assets/svgs/OvalAtas.svg";
import OvalBawah from "../assets/svgs/OvalBawah.svg";
import TelkomLogo from "../assets/svgs/LogoBukuTamuMerah.svg";
// Import icons untuk show/hide password
import { HiEye, HiEyeSlash } from "react-icons/hi2";

function page() {
  const { login } = useAuth();
  const [form, setForm] = React.useState({
    username: "",
    password: "",
  });

  const [error, setError] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false); // State untuk show/hide password

  const handleChenge = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi input kosong
    if (!form.username || !form.password) {
      Swal.fire({
        title: "Input Tidak Lengkap",
        text: "Mohon masukkan username dan password",
        icon: "warning",
        confirmButtonColor: "#dc2626",
        confirmButtonText: "OK"
      });
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Tampilkan loading
      Swal.fire({
        title: "Sedang Masuk...",
        text: "Mohon tunggu sebentar",
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await login(form);

      // Login berhasil
      await Swal.fire({
        title: "Login Berhasil!",
        text: `Selamat datang, ${form.username}!`,
        icon: "success",
        confirmButtonColor: "#16a34a",
        confirmButtonText: "Lanjutkan",
        timer: 2000,
        timerProgressBar: true
      });

    } catch (error) {
      console.error("Login error:", error);
      
      // Tutup loading
      Swal.close();
      
      // Tentukan pesan error
      let errorMessage = "Terjadi kesalahan saat login";
      let errorTitle = "Login Gagal";
      
      if (error.response) {
        // Error dari server
        const status = error.response.status;
        const serverMessage = error.response.data?.message || error.response.data?.error;
        
        switch (status) {
          case 401:
            errorTitle = "Login Ditolak";
            errorMessage = "Username atau password salah";
            break;
          case 403:
            errorTitle = "Akses Ditolak";
            errorMessage = "Akun Anda tidak memiliki akses";
            break;
          case 429:
            errorTitle = "Terlalu Banyak Percobaan";
            errorMessage = "Mohon tunggu sebentar sebelum mencoba lagi";
            break;
          case 500:
            errorTitle = "Server Error";
            errorMessage = "Terjadi masalah pada server. Coba lagi nanti";
            break;
          default:
            if (serverMessage) {
              errorMessage = serverMessage;
            }
        }
      } else if (error.request) {
        // Network error
        errorTitle = "Koneksi Bermasalah";
        errorMessage = "Tidak dapat terhubung ke server. Periksa koneksi internet Anda";
      }

      // Tampilkan error notification
      await Swal.fire({
        title: errorTitle,
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#dc2626",
        confirmButtonText: "Coba Lagi",
        showClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#282f37]">
      {/* Left side - Image with overlays */}
      <div className="relative w-1/2 h-full hidden md:block">
        <Image
          src={Stelker}
          alt="Stelker"
          className="object-cover h-full w-full"
          priority
        />
        <Image src={OvalAtas} alt="Oval Atas" className="absolute top-0 -right-32" />
        <Image src={OvalBawah} alt="Oval Bawah" className="absolute bottom-0 left-0" />
      </div>

      {/* Right side - Login form */}
      <div className="w-full md:w-1/2 flex items-center z-10 justify-center bg-white p-8 rounded-l-3xl">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <Image src={TelkomLogo} alt="Telkom Schools" width={180} height={60} />
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Input */}
            <div>
              <input
                name="username"
                onChange={handleChenge}
                type="text"
                placeholder="Nama Pengguna"
                className={`w-full px-4 py-3 rounded-full bg-gray-100 border transition-colors ${
                  error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-red-500'
                } focus:outline-none focus:ring-2`}
                disabled={isLoading}
                value={form.username}
              />
            </div>
            
            {/* Password Input with Show/Hide Toggle */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                onChange={handleChenge}
                placeholder="Kata Sandi"
                className={`w-full px-4 py-3 pr-12 rounded-full bg-gray-100 border transition-colors ${
                  error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-red-500'
                } focus:outline-none focus:ring-2`}
                disabled={isLoading}
                value={form.password}
              />
              
              {/* Show/Hide Password Button */}
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none"
                disabled={isLoading}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? (
                  <HiEyeSlash className="w-5 h-5" />
                ) : (
                  <HiEye className="w-5 h-5" />
                )}
              </button>
            </div>
            
            {/* Login Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 text-white rounded-full transition-all duration-200 ${
                  isLoading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700 hover:shadow-lg transform hover:scale-[1.02]'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Sedang Masuk...</span>
                  </div>
                ) : (
                  "LOGIN"
                )}
              </button>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-center text-sm text-red-600 flex items-center justify-center gap-2">
                  <span>⚠️</span>
                  {error}
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default page;