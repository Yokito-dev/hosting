"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import Swal from "sweetalert2";

// Interface untuk data guru dari API
interface GuruData {
  id?: number;
  nama: string;
  unit: string;
  telegram_id?: string;
}

// Interface untuk menyimpan guru per unit
interface GuruPerUnit {
  [unit: string]: string[];
}

const EditFormSubmission = () => {
  const { id } = useParams();
  const router = useRouter();
  const [formData, setFormData] = useState({
    nama_tamu: "",
    instansi: "",
    tujuan: "", 
    nama_yang_dikunjungi: "",
    keperluan: "",
    kartu_identitas: "",
    nomor_telepon: "",
    nomor_identitas: "",
    status: "Pending"
  });
  
  // State untuk menyimpan data original (sebelum edit)
  const [originalData, setOriginalData] = useState({
    nama_tamu: "",
    instansi: "",
    tujuan: "", 
    nama_yang_dikunjungi: "",
    keperluan: "",
    kartu_identitas: "",
    nomor_telepon: "",
    nomor_identitas: "",
    status: "Pending"
  });
  
  // Gunakan state untuk menyimpan data guru yang diambil dari API
  const [guruPerUnit, setGuruPerUnit] = useState<GuruPerUnit>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fungsi untuk mengambil data guru dari API
  const fetchGuruData = async () => {
    try {
      console.log("Mengambil data guru dari API...");
      const response = await axios.get("http://127.0.0.1:8000/api/guru-telegram-ids");
      
      // Log data mentah untuk debugging
      console.log("Data guru dari API:", response.data);
      
      // Kelompokkan guru berdasarkan unit
      const groupedGuru: GuruPerUnit = {};
      
      // Asumsikan response.data adalah array dari objek guru
      response.data.forEach((guru: GuruData) => {
        // Pastikan unit ada
        if (!guru.unit) return;
        
        // Inisialisasi array jika unit belum ada
        if (!groupedGuru[guru.unit]) {
          groupedGuru[guru.unit] = [];
        }
        
        // Tambahkan nama guru ke unit
        groupedGuru[guru.unit].push(guru.nama);
      });
      
      console.log("Data guru yang dikelompokkan:", groupedGuru);
      setGuruPerUnit(groupedGuru);
      
    } catch (error) {
      console.error("Error mengambil data guru:", error);
      // Tampilkan pesan error, tetapi jangan gagalkan seluruh proses
      Swal.fire({
        title: 'Peringatan',
        text: 'Gagal memuat data guru. Menggunakan data cadangan.',
        icon: 'warning',
        timer: 3000
      });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Ambil data guru terlebih dahulu
        await fetchGuruData();
        
        // Kemudian ambil data form submission
        const response = await axios.get(`http://127.0.0.1:8000/api/form-submissions/${id}`);
        
        // Assuming the API returns the data directly
        if (response.data) {
          const dataFromAPI = {
            nama_tamu: response.data.nama_tamu || "",
            instansi: response.data.instansi || "",
            tujuan: response.data.tujuan || "",
            nama_yang_dikunjungi: response.data.nama_yang_dikunjungi || "",
            keperluan: response.data.keperluan || "",
            kartu_identitas: response.data.kartu_identitas || "",
            nomor_identitas: response.data.nomor_identitas || "",
            nomor_telepon: response.data.nomor_telepon || "",
            status: response.data.status || "Pending"
          };
          
          setFormData(dataFromAPI);
          setOriginalData(dataFromAPI); // Simpan data original
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Gagal mengambil data. Silakan coba lagi nanti.");
        
        Swal.fire({
          title: 'Error!',
          text: 'Terjadi masalah dalam pengambilan data',
          icon: 'error'
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Fungsi untuk membandingkan data dan menampilkan perubahan
  const getChangedFields = () => {
    const changes: Array<{field: string, oldValue: string, newValue: string}> = [];
    
    const fieldLabels: {[key: string]: string} = {
      nama_tamu: "Nama Tamu",
      instansi: "Instansi",
      tujuan: "Tujuan",
      nama_yang_dikunjungi: "Nama yang Dikunjungi",
      keperluan: "Keperluan",
      kartu_identitas: "Kartu Identitas",
      nomor_identitas: "Nomor Identitas",
      nomor_telepon: "Nomor Telepon",
      status: "Status"
    };

    Object.keys(formData).forEach(key => {
      if (formData[key as keyof typeof formData] !== originalData[key as keyof typeof originalData]) {
        changes.push({
          field: fieldLabels[key] || key,
          oldValue: originalData[key as keyof typeof originalData] || "Kosong",
          newValue: formData[key as keyof typeof formData] || "Kosong"
        });
      }
    });

    return changes;
  };

  // Fungsi handleSubmit yang diperbarui dengan konfirmasi
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const changes = getChangedFields();
      
      // Jika tidak ada perubahan
      if (changes.length === 0) {
        Swal.fire({
          title: 'Tidak Ada Perubahan',
          text: 'Tidak ada data yang diubah.',
          icon: 'info'
        });
        return;
      }

      // Tampilkan konfirmasi dengan detail perubahan
      const changesHtml = changes.map(change => 
        `<div class="text-left mb-2">
          <strong>${change.field}:</strong><br>
          <span class="text-red-600">Dari: ${change.oldValue}</span><br>
          <span class="text-green-600">Ke: ${change.newValue}</span>
        </div>`
      ).join('');

      const result = await Swal.fire({
        title: 'Konfirmasi Perubahan Data',
        html: `
          <div class="text-left">
            <p class="mb-4"><strong>Berikut adalah perubahan yang akan disimpan:</strong></p>
            <div class="bg-gray-100 p-3 rounded max-h-60 overflow-y-auto">
              ${changesHtml}
            </div>
            <p class="mt-4 text-sm text-gray-600">Apakah Anda yakin ingin menyimpan perubahan ini?</p>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Ya, Simpan Perubahan!',
        cancelButtonText: 'Batal',
        width: '600px'
      });
      
      if (result.isConfirmed) {
        try {
          // Loading state
          Swal.fire({
            title: 'Menyimpan Perubahan...',
            text: 'Mohon tunggu sebentar',
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });
          
          // Simpan data sebelum update untuk perbandingan
          const dataBeforeUpdate = { ...originalData };
          
          // Gunakan endpoint yang konsisten dengan pattern yang ada
          const response = await axios.put(
            `http://127.0.0.1:8000/api/form-submissions/${id}`,
            formData
          );
          
          console.log("Respons dari server:", response.data);
          
          // Tampilkan konfirmasi sukses dengan detail perubahan
          const successChangesHtml = changes.map(change => 
            `<div class="text-left mb-2">
              <strong>${change.field}</strong><br>
              <span class="text-gray-500">✓ Berhasil diubah dari "${change.oldValue}" menjadi "${change.newValue}"</span>
            </div>`
          ).join('');

          await Swal.fire({
            title: 'Berhasil Disimpan!',
            html: `
              <div class="text-left">
                <p class="mb-4 text-green-600"><strong>Data tamu berhasil diperbarui!</strong></p>
                <div class="bg-green-50 p-3 rounded max-h-60 overflow-y-auto">
                  <p class="font-semibold mb-2">Perubahan yang disimpan:</p>
                  ${successChangesHtml}
                </div>
                <p class="mt-4 text-sm text-gray-600">Anda akan diarahkan kembali ke halaman daftar tamu.</p>
              </div>
            `,
            icon: 'success',
            confirmButtonText: 'OK',
            width: '600px'
          });

          // Update originalData dengan data yang baru
          setOriginalData(formData);

          // Redirect to form submissions page after successful update
          router.push('/daftaradmin');
        } catch (error) {
          console.error("Error saat mengirim data:", error);
          
          // Coba dengan endpoint alternatif jika yang pertama gagal
          try {
            console.log("Mencoba dengan endpoint alternatif...");
            const response = await axios.patch(
              `http://127.0.0.1:8000/api/form-submissions/${id}`,
              formData
            );
            
            console.log("Respons dari endpoint alternatif:", response.data);
            
            // Tampilkan konfirmasi sukses
            const successChangesHtml = changes.map(change => 
              `<div class="text-left mb-2">
                <strong>${change.field}</strong><br>
                <span class="text-gray-500">✓ Berhasil diubah dari "${change.oldValue}" menjadi "${change.newValue}"</span>
              </div>`
            ).join('');

            await Swal.fire({
              title: 'Berhasil Disimpan!',
              html: `
                <div class="text-left">
                  <p class="mb-4 text-green-600"><strong>Data tamu berhasil diperbarui!</strong></p>
                  <div class="bg-green-50 p-3 rounded max-h-60 overflow-y-auto">
                    <p class="font-semibold mb-2">Perubahan yang disimpan:</p>
                    ${successChangesHtml}
                  </div>
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK',
              width: '600px'
            });
            
            // Update originalData
            setOriginalData(formData);
            
            // Redirect setelah sukses
            router.push('/daftaradmin');
          } catch (secondError) {
            console.error("Error dengan endpoint alternatif:", secondError);
            throw secondError;
          }
        }
      }
    } catch (error) {
      let errorMessage = 'Terjadi kesalahan saat menyimpan data';
      
      if (axios.isAxiosError(error)) {
        console.error("Response error:", error.response?.data);
        errorMessage = error.response?.data?.message || errorMessage;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      Swal.fire({
        title: 'Gagal Menyimpan!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const selectedTujuan = formData.tujuan;

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="p-10">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Edit Data Tamu</h1>
            <button
              onClick={() => router.push('/daftaradmin')}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              ✕ Tutup
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nama Tamu */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Nama Tamu</label>
              <input
                type="text"
                name="nama_tamu"
                value={formData.nama_tamu}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Instansi */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Instansi</label>
              <input
                type="text"
                name="instansi"
                value={formData.instansi}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Tujuan */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Tujuan</label>
              <select
                name="tujuan"
                value={formData.tujuan || ""}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">-- Pilih Tujuan --</option>
                {Object.keys(guruPerUnit).length > 0 ? (
                  Object.keys(guruPerUnit).map((unitKey) => (
                    <option key={unitKey} value={unitKey}>
                      {unitKey}
                    </option>
                  ))
                ) : (
                  <option disabled>Loading data unit...</option>
                )}
              </select>
            </div>

            {/* Nama yang Dikunjungi */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Nama yang Dikunjungi</label>
              <select
                name="nama_yang_dikunjungi"
                value={formData.nama_yang_dikunjungi || ""}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">-- Pilih Nama --</option>
                {selectedTujuan && 
                 guruPerUnit[selectedTujuan] && 
                 guruPerUnit[selectedTujuan].length > 0 ? (
                  guruPerUnit[selectedTujuan].map((guru) => (
                    <option key={guru} value={guru}>
                      {guru}
                    </option>
                  ))
                ) : (
                  <option disabled>
                    {selectedTujuan ? "Tidak ada guru di unit ini" : "Pilih tujuan terlebih dahulu"}
                  </option>
                )}
              </select>
            </div>

            {/* Keperluan */}
            <div className="md:col-span-2">
              <label className="block font-semibold text-gray-700 mb-2">Keperluan</label>
              <input
                type="text"
                name="keperluan"
                value={formData.keperluan}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Kartu Identitas */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Kartu Identitas</label>
              <select
                name="kartu_identitas"
                value={formData.kartu_identitas}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">-- Pilih Jenis Identitas --</option>
                <option value="KTP (Kartu Tanda Penduduk)">
                  KTP (Kartu Tanda Penduduk)
                </option>
                <option value="NPWP (Nomor Pokok Wajib Pajak)">
                  NPWP (Nomor Pokok Wajib Pajak)
                </option>
                <option value="ID Pegawai / Karyawan">
                  ID Pegawai / Karyawan
                </option>
              </select>
            </div>

            {/* Nomor Identitas */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Nomor Identitas</label>
              <input
                type="text"
                name="nomor_identitas"
                value={formData.nomor_identitas}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Nomor Telepon */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Nomor Telepon</label>
              <input
                type="text"
                name="nomor_telepon"
                value={formData.nomor_telepon}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Status */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status || "Pending"}
                onChange={handleChange}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Pending">Pending</option>
                <option value="Selesai">Selesai</option>
                <option value="Batal">Batal</option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="md:col-span-2 pt-4">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors font-semibold"
              >
                💾 Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditFormSubmission;