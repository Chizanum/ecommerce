import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import axiosInstance from '../lib/axios';
import { Trash2, Plus, Smartphone, Save } from 'lucide-react';

export default function ContentPage() {
    const { getToken } = useAuth();

    // Config State
    const [heroConfig, setHeroConfig] = useState({
        title: '',
        subtitle: '',
        ctaText: '',
        imageUrl: ''
    });

    const [promoConfig, setPromoConfig] = useState({
        title: '',
        subtitle: '',
        ctaText: '',
        imageUrl: ''
    });

    // Category State
    const [categories, setCategories] = useState([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = await getToken();
            const [heroRes, promoRes, catRes] = await Promise.all([
                axiosInstance.get('/config/hero', { headers: { Authorization: `Bearer ${token}` } }),
                axiosInstance.get('/config/promo', { headers: { Authorization: `Bearer ${token}` } }),
                axiosInstance.get('/categories')
            ]);

            setHeroConfig(heroRes.data.data);
            setPromoConfig(promoRes.data.data);
            setCategories(catRes.data.data);
        } catch (error) {
            console.error(error);
            alert("Failed to load content.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleHeroUpdate = async () => {
        try {
            const token = await getToken();
            await axiosInstance.put('/config/hero', heroConfig, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Hero section updated!");
        } catch (error) {
            alert("Failed to update hero.");
        }
    };

    const handlePromoUpdate = async () => {
        try {
            const token = await getToken();
            await axiosInstance.put('/config/promo', promoConfig, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Promo banner updated!");
        } catch (error) {
            alert("Failed to update promo.");
        }
    };

    const handleAddCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            const token = await getToken();
            const res = await axiosInstance.post('/categories', { name: newCategoryName }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCategories([...categories, { ...res.data.data, productsCount: 0 }]); // Optimistic add
            setNewCategoryName('');
            alert("Category added!");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to add category.");
        }
    };

    const handleDeleteCategory = async (id) => {
        if (!window.confirm("Are you sure? This will not delete products but remove the category from filters.")) return;
        try {
            const token = await getToken();
            await axiosInstance.delete(`/categories/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCategories(categories.filter(c => c.id !== id));
            alert("Category deleted!");
        } catch (error) {
            alert("Failed to delete category.");
        }
    };

    if (isLoading) return <div className="p-8">Loading...</div>;

    return (
        <div className="flex flex-col lg:flex-row h-full gap-6">
            {/* LEFT: Editors */}
            <div className="flex-1 space-y-6 overflow-y-auto pr-2">

                {/* Hero Editor */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold mb-4">Home Hero Section</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <textarea
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                rows="2"
                                value={heroConfig.title}
                                onChange={(e) => setHeroConfig({ ...heroConfig, title: e.target.value })}
                            />
                            <p className="text-xs text-gray-500 mt-1">Use \n for line breaks.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={heroConfig.subtitle}
                                onChange={(e) => setHeroConfig({ ...heroConfig, subtitle: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={heroConfig.ctaText}
                                onChange={(e) => setHeroConfig({ ...heroConfig, ctaText: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={heroConfig.imageUrl}
                                onChange={(e) => setHeroConfig({ ...heroConfig, imageUrl: e.target.value })}
                            />
                        </div>
                        <button
                            onClick={handleHeroUpdate}
                            className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                        >
                            <Save size={18} /> Save Changes
                        </button>
                    </div>
                </div>

                {/* Promo Banner Editor */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold mb-4">Promo Banner</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={promoConfig.title}
                                onChange={(e) => setPromoConfig({ ...promoConfig, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={promoConfig.subtitle}
                                onChange={(e) => setPromoConfig({ ...promoConfig, subtitle: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={promoConfig.ctaText}
                                onChange={(e) => setPromoConfig({ ...promoConfig, ctaText: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                            <input
                                className="w-full p-3 border rounded-lg"
                                value={promoConfig.imageUrl}
                                onChange={(e) => setPromoConfig({ ...promoConfig, imageUrl: e.target.value })}
                            />
                        </div>
                        <button
                            onClick={handlePromoUpdate}
                            className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                        >
                            <Save size={18} /> Save Changes
                        </button>
                    </div>
                </div>

                {/* Category Editor */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold mb-4">Categories</h2>
                    <div className="flex gap-2 mb-4">
                        <input
                            className="flex-1 p-3 border rounded-lg"
                            placeholder="New Category Name (e.g. Shoes)"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                        />
                        <button
                            onClick={handleAddCategory}
                            className="bg-black text-white px-4 rounded-lg hover:bg-gray-800"
                        >
                            <Plus />
                        </button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {categories.map(cat => (
                            <div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group">
                                <span className="font-medium">{cat.name}</span>
                                <button
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT: Live Preview */}
            <div className="w-[380px] shrink-0 sticky top-6">
                <div className="bg-gray-900 rounded-[3rem] p-4 shadow-2xl border-4 border-gray-800 relative h-[780px] overflow-hidden">
                    {/* Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-20"></div>

                    {/* Screen Content */}
                    <div className="bg-white h-full w-full rounded-[2.2rem] overflow-y-auto relative flex flex-col">
                        {/* Fake Header */}
                        <div className="px-6 py-6 pt-10 flex justify-between items-center bg-white">
                            <div>
                                <h1 className="text-lg font-bold tracking-tight">ULTRASHOP</h1>
                                <p className="text-gray-500 text-[10px] uppercase tracking-wider">Est. 2024</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-gray-100"></div>
                        </div>

                        {/* Hero Preview */}
                        <div className="px-4">
                            <div className="w-full h-[380px] rounded-[2rem] overflow-hidden relative bg-black shadow-lg group">
                                {heroConfig.imageUrl && (
                                    <img
                                        src={heroConfig.imageUrl}
                                        className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                                        alt="Hero"
                                    />
                                )}
                                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 to-transparent"></div>

                                <div className="absolute bottom-8 left-6 right-6 z-10">
                                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full w-fit mb-3">
                                        <span className="text-white text-[10px] font-bold uppercase tracking-wider">New Season</span>
                                    </div>
                                    <h1 className="text-white text-3xl font-bold leading-tight mb-4 whitespace-pre-wrap">
                                        {heroConfig.title || "Hero Title"}
                                    </h1>
                                    <button className="bg-white px-6 py-3 rounded-full flex items-center gap-2 hover:scale-105 transition-transform">
                                        <span className="text-black text-sm font-bold">{heroConfig.ctaText || "CTA Button"}</span>
                                        <span className="text-black">→</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Fake Content Below */}
                        <div className="px-4 mt-6">
                            <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
                                {categories.map((cat, i) => (
                                    <div key={i} className={`shrink-0 px-4 py-2 rounded-full border text-xs font-medium ${i === 0 ? 'bg-black text-white border-black' : 'bg-white text-black border-gray-200'}`}>
                                        {cat.name}
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-2">
                                <div className="h-40 bg-gray-100 rounded-2xl"></div>
                                <div className="h-40 bg-gray-100 rounded-2xl"></div>
                            </div>

                            {/* Promo Banner Preview */}
                            <div className="mt-6 h-24 rounded-2xl overflow-hidden relative bg-gray-100">
                                {promoConfig.imageUrl && (
                                    <img
                                        src={promoConfig.imageUrl}
                                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                                        alt="Promo"
                                    />
                                )}
                                <div className="relative z-10 p-3 flex flex-col justify-center h-full">
                                    <p className="text-[8px] font-bold uppercase tracking-wider text-black mb-1">
                                        {promoConfig.subtitle || "Subtitle"}
                                    </p>
                                    <p className="text-sm font-bold text-black mb-2 leading-tight">
                                        {promoConfig.title || "Promo Title"}
                                    </p>
                                    <div className="bg-black px-3 py-1 rounded-full self-start">
                                        <span className="text-white text-[8px] font-bold">
                                            {promoConfig.ctaText || "CTA"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Phone Frame Gloss */}
                        <div className="absolute inset-0 rounded-[2.2rem] border border-white/10 pointer-events-none z-30"></div>
                    </div>
                </div>
                <div className="text-center mt-4 text-gray-500 flex items-center justify-center gap-2">
                    <Smartphone size={16} /> <span className="text-sm font-medium">Live Mobile Preview</span>
                </div>
            </div>
        </div>
    );
}
