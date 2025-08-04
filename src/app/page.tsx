import React from "react";
import icon from "./assets/svgs/LogoBukuTamu.svg";
import Image from "next/image";
import bulatlkiri from "./assets/svgs/LingkaranKiri.svg";
import segitiga1 from "./assets/svgs/SegitigaBawah.svg";
import segitiga2 from "./assets/svgs/SegitigaAtas.svg";
import Gambar from "./assets/images/smktelkom.png";
import bulatlkanan from "./assets/svgs/LingkaranKanan.svg";
import Link from "next/link";
import { HiOutlineClipboardDocumentList, HiSparkles } from "react-icons/hi2";

function page() {
  return (
    <div style={{ backgroundColor: "#BC2D32" }} className="min-h-screen">
      {/* Desktop View */}
      <div className="hidden xl:flex justify min-h-screen">
        <div className="mt-6">
          <Image alt="Icon" src={icon} height={135} width={135} />

          <Image alt="bulat kiri" src={bulatlkiri} className="mt-[60px]" />
          <div className="absolute ml-[100px] mt-[-130px]">
            <div className="inline-flex items-center mb-5 gap-2 bg-white/15 px-4 py-2 rounded-full border border-white/30 backdrop-blur-md">
              <HiSparkles className="text-white text-lg" />
              <span className="text-white font-medium text-sm">
                Buku Tamu Digital
              </span>
            </div>
            <p className="text-5xl font-medium text-white leading-none">
              Selamat datang di <br />
              SMK Telkom Makassar
            </p>
            <Link href="/form">
              <button className="bg-white hover:bg-red-800 hover:p-[10px] transition duration-300 ease-in-out hover:text-white flex text-[#E4262C] p-[7px] text-[14px] mt-6 ml-[150px] rounded-[13px]">
                <HiOutlineClipboardDocumentList className="text-[19px] mt-[2px] ml-2 mr-1" />
                <span className="mt-[2px] tracking-wider mr-2">
                  Isi Formulir
                </span>
              </button>
            </Link>
          </div>
          <Image alt="segitiga" src={segitiga1} className="mt-[58px]" />
        </div>

        <div>
          <Image alt="segitiga2" src={segitiga2} className="ml-[380px]" />
          <div className="">
            <Image
              alt="bulatkanan"
              src={bulatlkanan}
              className="ml-[90px] mt-[-70px] mb-10"
            />
            <p className="ml-[130px] text-white opacity-60">Dibuat Oleh ConverLab</p>
          </div>
        </div>
        <Image
          alt="Gambar"
          src={Gambar}
          className="absolute ml-[625px]"
          width={655}
        />
      </div>

      {/* Mobile View */}
      <div className="xl:hidden relative flex flex-col items-center justify-between min-h-screen px-6 py-10">
        {/* Top decorative element */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#ce6b6f] rounded-bl-full opacity-20"></div>

        {/* Header Section */}
        <div className="w-full flex flex-col items-center pt-6">
          <Image
            alt="Icon"
            src={icon}
            width={140}
            className="drop-shadow-lg transform hover:scale-105 transition-transform duration-300"
          />

          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full border border-white/30">
              <HiSparkles className="text-white text-lg" />
              <span className="text-white font-medium text-sm">
                Buku Tamu Digital
              </span>
            </div>

            <h1 className="text-white text-3xl font-semibold leading-relaxed tracking-wide">
              Selamat datang di SMK Telkom Makassar
            </h1>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center w-full my-8">
          <div className="relative w-full max-w-[320px] mb-8">
            <div className="absolute inset-0 bg-gradient-to-br from-[#d62b4e]/20 to-[#BC2D32]/20 rounded-2xl transform translate-x-2 translate-y-2"></div>
            <Image
              alt="Gambar"
              src={Gambar}
              className="rounded-2xl shadow-lg hidden:border border-white/20 w-full h-auto object-cover relative z-10"
              width={300}
            />
          </div>

          <Link href="/form" className="w-full max-w-[240px]">
            <button className="bg-white text-[#E4262C] hover:bg-red-800 hover:text-white px-6 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition duration-300 w-full shadow-lg transform hover:scale-105">
              <HiOutlineClipboardDocumentList className="text-lg" />
              Isi Formulir
            </button>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center w-full mt-auto">
          <p className="text-[#ce6b6f] text-sm font-medium">
            Dibuat Oleh ConverLab
          </p>
        </div>

        {/* Bottom decorative element */}
        <div className="absolute bottom-0 left-0 w-28 h-28 bg-[#ce6b6f] rounded-tr-full opacity-20"></div>
      </div>
    </div>
  );
}

export default page;
