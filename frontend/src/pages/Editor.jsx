import React, { useState, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

const STYLE_PRESETS = [
    { id: 'studio', label: 'Studio Putih', prompt: 'with a clean white studio background and soft lighting' },
    { id: 'outdoor', label: 'Outdoor / Alam', prompt: 'with a natural outdoor background, greenery, and warm sunlight' },
    { id: 'wooden', label: 'Meja Kayu Klasik', prompt: 'on a rustic wooden table with warm ambient lighting' },
    { id: 'festive', label: 'Festive / Promo', prompt: 'with colorful festive decorations and celebration vibes' },
    { id: 'luxury', label: 'Luxury / Elegant', prompt: 'with a luxurious dark marble background and golden accents' },
    { id: 'flatlay', label: 'Flat Lay', prompt: 'in a top-down flat lay arrangement with aesthetic props' },
];

const PRODUCT_CATEGORIES = [
    { id: 'general', label: 'Umum', desc: 'Deteksi otomatis' },
    { id: 'fashion', label: 'Fashion', desc: 'Dipakai model tanpa wajah' },
    { id: 'food', label: 'F&B', desc: 'Setting makanan & minuman' },
    { id: 'beauty', label: 'Beauty', desc: 'Elegant & spa-like' },
    { id: 'tech', label: 'Tech', desc: 'Modern & futuristik' },
    { id: 'home', label: 'Home', desc: 'Interior cozy & aesthetic' },
];

const DOWNLOAD_SIZES = [
    { label: 'Instagram Post', width: 1080, height: 1080, desc: '1080×1080' },
    { label: 'Instagram Story', width: 1080, height: 1920, desc: '1080×1920' },
    { label: 'Facebook / Marketplace', width: 1200, height: 1200, desc: '1200×1200' },
    { label: 'Shopee / Tokopedia', width: 800, height: 800, desc: '800×800' },
    { label: 'Original', width: 0, height: 0, desc: 'Ukuran asli' },
];

function Editor() {
    const [mode, setMode] = useState(1);
    const [selectedPreset, setSelectedPreset] = useState(STYLE_PRESETS[0].id);
    const [selectedCategory, setSelectedCategory] = useState('general');
    const [files, setFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showSizeMenu, setShowSizeMenu] = useState(null); // index of result showing menu
    const fileInputRef = useRef(null);

    const handleFiles = (newFiles) => {
        const fileArray = Array.from(newFiles);
        setFiles((prev) => [...prev, ...fileArray]);
        fileArray.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviews((prev) => [...prev, e.target.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
    };

    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };

    const handleFileInput = (e) => {
        if (e.target.files.length > 0) handleFiles(e.target.files);
    };

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
        setPreviews((prev) => prev.filter((_, i) => i !== index));
    };

    const handleGenerate = async () => {
        if (files.length === 0) return;
        setLoading(true);
        setError(null);
        setResults([]);

        try {
            const formData = new FormData();
            files.forEach((file) => formData.append('files', file));
            formData.append('mode', mode);
            formData.append('category', selectedCategory);
            const preset = STYLE_PRESETS.find(p => p.id === selectedPreset);
            if (preset) formData.append('style_prompt', preset.prompt);

            const response = await fetch(`${API_URL}/generate/`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();

            if (data.status === 'success') {
                setResults(data.data);
            } else {
                setError(data.message || 'Gagal menghasilkan gambar');
            }
        } catch (err) {
            setError('Tidak bisa terhubung ke server. Pastikan backend berjalan.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = (base64Data, index, size) => {
        setShowSizeMenu(null);

        if (size.width === 0) {
            // Original size — direct download
            const link = document.createElement('a');
            link.href = `data:image/png;base64,${base64Data}`;
            link.download = `imago-result-${index + 1}-original.png`;
            link.click();
            return;
        }

        // Resize with canvas
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = size.width;
            canvas.height = size.height;
            const ctx = canvas.getContext('2d');

            // Fill with white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size.width, size.height);

            // Cover-fit the image
            const scale = Math.max(size.width / img.width, size.height / img.height);
            const x = (size.width - img.width * scale) / 2;
            const y = (size.height - img.height * scale) / 2;
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `imago-${size.label.replace(/\s+/g, '-').toLowerCase()}-${index + 1}.png`;
                link.click();
                URL.revokeObjectURL(url);
            }, 'image/png');
        };
        img.src = `data:image/png;base64,${base64Data}`;
    };

    return (
        <main className="flex-1 flex flex-col items-center px-6 py-8">
            {/* Title */}
            <h1 className="text-3xl md:text-4xl text-white font-jersey font-bold text-center">
                Perubahan Foto Produk Biasa Menjadi Tampilan Profesional
            </h1>

            {/* Mode Toggle */}
            <div className="flex mt-6 bg-[#0c4a6e] rounded-full overflow-hidden border border-white/15">
                <button
                    onClick={() => setMode(1)}
                    className={`px-6 py-2 text-[14px] font-semibold transition-all duration-300 ${mode === 1
                        ? 'bg-white/20 text-white'
                        : 'text-gray-300 hover:text-white'
                        }`}
                >
                    satu per satu (individual)
                </button>
                <button
                    onClick={() => setMode(2)}
                    className={`px-6 py-2 text-[14px] font-semibold transition-all duration-300 ${mode === 2
                        ? 'bg-white/20 text-white'
                        : 'text-gray-300 hover:text-white'
                        }`}
                >
                    Gabungan
                </button>
            </div>

            {/* Product Category Selector */}
            <div className="max-w-5xl w-full mt-6 animate-[fadeIn_0.4s_ease-out]">
                <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-white/15"></div>
                    <span className="text-[11px] font-semibold text-gray-200 uppercase tracking-widest">Kategori Produk</span>
                    <div className="h-px flex-1 bg-white/15"></div>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {PRODUCT_CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl text-center transition-all duration-300 border ${selectedCategory === cat.id
                                    ? 'bg-[#DBB000]/20 border-[#DBB000] shadow-[0_0_15px_rgba(219,176,0,0.25)]'
                                    : 'bg-[#0c4a6e]/60 border-white/10 hover:bg-[#0c4a6e] hover:border-white/20'
                                }`}
                        >
                            <span className={`text-[12px] font-semibold leading-tight ${selectedCategory === cat.id ? 'text-[#DBB000]' : 'text-gray-200'}`}>
                                {cat.label}
                            </span>
                            <span className={`text-[10px] leading-tight ${selectedCategory === cat.id ? 'text-[#DBB000]/80' : 'text-gray-300'}`}>
                                {cat.desc}
                            </span>
                            {selectedCategory === cat.id && (
                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#DBB000] rounded-full flex items-center justify-center">
                                    <span className="text-[8px] text-black font-bold">✓</span>
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Panels */}
            <div className="max-w-5xl w-full mt-8 flex flex-col md:flex-row gap-6">
                {/* Left Panel: Upload */}
                <div className="w-full md:w-1/2 bg-[#0c4a6e]/90 backdrop-blur-md rounded-2xl border border-white/15 p-5 flex flex-col shadow-xl">
                    <h3 className="text-[14px] font-semibold text-gray-200 mb-4">Produk Anda</h3>

                    {/* Upload Area */}
                    <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-3 ${previews.length > 0 ? 'min-h-[180px]' : 'min-h-[300px] flex-1'} ${isDragging
                            ? 'border-[#DBB000] bg-[#DBB000]/15'
                            : 'border-white/25 bg-white/5 hover:border-white/40 hover:bg-white/10'
                            }`}
                    >
                        {previews.length > 0 ? (
                            <div className="w-full p-3 grid grid-cols-3 gap-2">
                                {previews.map((preview, index) => (
                                    <div key={index} className="relative group rounded-lg overflow-hidden aspect-square">
                                        <img src={preview} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                                            className="absolute top-1 right-1 w-5 h-5 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                                        >✕</button>
                                    </div>
                                ))}
                                <div className="rounded-lg border-2 border-dashed border-white/30 aspect-square flex items-center justify-center hover:border-white/50 transition-colors">
                                    <span className="text-2xl text-white/50">+</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
                                    <span className="text-2xl text-white/80">+</span>
                                </div>
                                <p className="text-[13px] text-gray-200 text-center px-4">
                                    Tarik dan lepas foto di sini, atau klik untuk memilih
                                </p>
                            </>
                        )}
                    </div>

                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileInput} className="hidden" />

                    {/* Style Presets — only visible after upload */}
                    {previews.length > 0 && (
                        <div className="mt-4 animate-[fadeIn_0.4s_ease-out]">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="h-px flex-1 bg-white/15"></div>
                                <span className="text-[11px] font-semibold text-gray-200 uppercase tracking-widest">Gaya Visual</span>
                                <div className="h-px flex-1 bg-white/15"></div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {STYLE_PRESETS.map((preset) => (
                                    <button
                                        key={preset.id}
                                        onClick={() => setSelectedPreset(preset.id)}
                                        className={`relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl text-center transition-all duration-300 border ${selectedPreset === preset.id
                                            ? 'bg-[#DBB000]/20 border-[#DBB000] shadow-[0_0_15px_rgba(219,176,0,0.25)]'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <span className={`text-[11px] font-medium leading-tight ${selectedPreset === preset.id ? 'text-[#DBB000]' : 'text-gray-200'}`}>
                                            {preset.label}
                                        </span>
                                        {selectedPreset === preset.id && (
                                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#DBB000] rounded-full flex items-center justify-center">
                                                <span className="text-[8px] text-black font-bold">✓</span>
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Generate Button */}
                    <button
                        onClick={handleGenerate}
                        disabled={files.length === 0 || loading}
                        className={`mt-4 w-full py-3 rounded-xl font-bold text-[18px] transition-all duration-300 ${files.length === 0 || loading
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            : 'bg-[#DBB000] text-white hover:bg-[#c9a200] hover:shadow-lg hover:shadow-[#DBB000]/30 active:scale-[0.98] cursor-pointer'
                            }`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Generating...
                            </span>
                        ) : (
                            'Generate'
                        )}
                    </button>
                </div>

                {/* Right Panel: Result */}
                <div className="w-full md:w-1/2 bg-[#0c4a6e]/90 backdrop-blur-md rounded-2xl border border-white/15 p-5 flex flex-col shadow-xl">
                    <h3 className="text-[14px] font-semibold text-gray-200 mb-4">Result</h3>

                    <div className="flex-1 min-h-[300px] rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center overflow-hidden">
                        {error ? (
                            <div className="text-center px-6">
                                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-3">
                                    <span className="text-red-400 text-xl">!</span>
                                </div>
                                <p className="text-red-400 text-[14px]">{error}</p>
                            </div>
                        ) : results.length > 0 ? (
                            <div className="w-full h-full p-3 flex flex-col gap-3 overflow-y-auto">
                                {results.map((result, index) => (
                                    <div key={index} className="relative group">
                                        <img
                                            src={`data:image/png;base64,${result.generated_image}`}
                                            alt={`Result ${index + 1}`}
                                            className="w-full rounded-lg object-contain"
                                        />
                                        {/* Download button with size menu */}
                                        <div className="absolute bottom-3 right-3">
                                            <button
                                                onClick={() => setShowSizeMenu(showSizeMenu === index ? null : index)}
                                                className="px-4 py-2 bg-[#DBB000] text-white text-[12px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#c9a200] cursor-pointer"
                                            >
                                                Download
                                            </button>

                                            {/* Size dropdown menu */}
                                            {showSizeMenu === index && (
                                                <div className="absolute bottom-12 right-0 bg-[#082f49] border border-white/20 rounded-xl shadow-2xl py-2 w-56 z-50">
                                                    <p className="px-4 py-1 text-[11px] text-gray-300 uppercase tracking-wider">Pilih ukuran</p>
                                                    {DOWNLOAD_SIZES.map((size, sIdx) => (
                                                        <button
                                                            key={sIdx}
                                                            onClick={() => handleDownload(result.generated_image, index, size)}
                                                            className="w-full px-4 py-2 text-left hover:bg-white/10 transition-colors flex justify-between items-center cursor-pointer"
                                                        >
                                                            <span className="text-[13px] text-gray-100">{size.label}</span>
                                                            <span className="text-[11px] text-gray-300">{size.desc}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center px-6">
                                <svg className="w-16 h-16 mx-auto mb-3 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <path d="M21 15l-5-5L5 21" />
                                </svg>
                                <p className="text-[13px] text-gray-300 leading-relaxed">
                                    Hasil generate foto akan<br />
                                    muncul disini. Pilih mode, dan<br />
                                    klik "Generate"
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}

export default Editor;
