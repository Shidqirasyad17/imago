import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import product1 from '../assets/product1.png';
import product2 from '../assets/product2.png';
import product3 from '../assets/product3.png';

const images = [product1, product2, product3];
const AUTO_SLIDE_INTERVAL = 3000;

function Home() {
    const [activeSlide, setActiveSlide] = useState(0);
    const navigate = useNavigate();

    const goToSlide = useCallback((index) => {
        setActiveSlide(index);
    }, []);

    const goNext = useCallback(() => {
        setActiveSlide((prev) => (prev + 1) % images.length);
    }, []);

    const goPrev = useCallback(() => {
        setActiveSlide((prev) => (prev - 1 + images.length) % images.length);
    }, []);

    // Auto-slide
    useEffect(() => {
        const timer = setInterval(goNext, AUTO_SLIDE_INTERVAL);
        return () => clearInterval(timer);
    }, [activeSlide, goNext]);

    return (
        <main className="flex-1 flex flex-col items-center text-center px-4">
            <h1 className="text-5xl text-white mt-9 font-jersey font-bold">Ubah foto produk sederhana menjadi visual profesional.</h1>
            <h2 className="text-[18px] text-gray-200 font-semibold">Hanya upload, dan <span className="text-[#DBB000]">IMAGO</span> akan membereskannya.</h2>
            <div className="bg-[#DBB000] transition duration-150 delay-80 hover:-translate-y-1 hover:scale-110 hover:bg-[#c9a200] hover:delay-50 text-white font-bold py-2 px-4 rounded-2xl mt-5 hover:text-white cursor-pointer shadow-lg shadow-black/20">
                <button className="text-[20px] cursor-pointer" onClick={() => navigate('/editor')}>Coba sekarang</button>
            </div>

            {/* Carousel + Description Section */}
            <div className="max-w-6xl w-full mt-14 mb-10 px-8 flex flex-col md:flex-row items-center gap-10">
                {/* Left: Image Carousel */}
                <div className="flex flex-col items-center w-full md:w-[55%]">
                    {/* Carousel Container */}
                    <div className="relative flex items-center justify-center w-full h-[400px] overflow-hidden">
                        {/* Left peek image */}
                        <div
                            onClick={goPrev}
                            className="absolute left-0 z-0 w-[220px] h-[300px] rounded-xl overflow-hidden transition-all duration-500 cursor-pointer hover:opacity-80 border border-white/10"
                            style={{ opacity: 0.4 }}
                        >
                            <img
                                src={images[(activeSlide - 1 + images.length) % images.length]}
                                alt="Previous product"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-[#0284C7]/40"></div>
                        </div>

                        {/* Center active image */}
                        <div className="relative z-10 w-[340px] h-[340px] rounded-xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.4)] ring-1 ring-white/20 transition-all duration-500">
                            <img
                                src={images[activeSlide]}
                                alt="Product showcase"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Right peek image */}
                        <div
                            onClick={goNext}
                            className="absolute right-0 z-0 w-[220px] h-[300px] rounded-xl overflow-hidden transition-all duration-500 cursor-pointer hover:opacity-80 border border-white/10"
                            style={{ opacity: 0.4 }}
                        >
                            <img
                                src={images[(activeSlide + 1) % images.length]}
                                alt="Next product"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-[#0284C7]/40"></div>
                        </div>
                    </div>

                    {/* Dot Indicators */}
                    <div className="flex gap-3 mt-5">
                        {images.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`w-3 h-3 rounded-full transition-all duration-300 cursor-pointer ${index === activeSlide
                                    ? 'bg-[#DBB000] scale-125'
                                    : 'bg-white/30 hover:bg-white/60'
                                    }`}
                                aria-label={`Slide ${index + 1}`}
                            />
                        ))}
                    </div>

                    {/* Caption */}
                    <p className="text-[12px] text-gray-200 mt-3 italic">
                        gambar diatas merupakan contoh foto produk yang dihasilkan oleh IMAGO
                    </p>
                </div>

                {/* Right: Description */}
                <div className="w-full md:w-[45%]">
                    <div className="bg-[#0c4a6e]/80 backdrop-blur-md rounded-2xl p-8 border border-white/15 shadow-xl">
                        <p className="text-[17px] leading-[1.9] text-gray-100 text-justify">
                            IMAGO adalah sebuah aplikasi berbasis kecerdasan buatan, bertugas untuk
                            membantu para UMKM / pembisnis pemula. Dengan cara mengubah foto produk
                            biasa menjadi foto produk dengan visual profesional. IMAGO menggunakan
                            metode one-click, pengguna hanya perlu mengirim foto yang ingin diubah
                            visualnya, dan IMAGO akan merubah foto produk menjadi foto produk layaknya
                            profesional.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default Home;
