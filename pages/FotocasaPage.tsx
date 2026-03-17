
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLeads } from '../App';

const FotocasaPage: React.FC = () => {
    const { properties } = useLeads();
    const fotocasaProperties = properties.filter(p => p.source === 'Fotocasa');

    const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'newest'>('newest');
    const [search, setSearch] = useState('');

    const filtered = fotocasaProperties
        .filter(p => {
            if (!search) return true;
            const q = search.toLowerCase();
            return (
                p.title.toLowerCase().includes(q) ||
                (p.location || '').toLowerCase().includes(q) ||
                (p.street || '').toLowerCase().includes(q) ||
                (p.zipCode || '').toLowerCase().includes(q) ||
                (p.description || '').toLowerCase().includes(q)
            );
        })
        .sort((a, b) => {
            if (sortBy === 'price-asc') return a.price - b.price;
            if (sortBy === 'price-desc') return b.price - a.price;
            return 0; // newest = default order from DB
        });

    const conservationLabel = (val?: string) => {
        if (val === '1') return 'New';
        if (val === '2') return 'Needs Work';
        if (val === '3') return 'Good';
        return val || '—';
    };

    const propertyTypeLabel = (val?: string) => {
        if (val === '1') return 'House';
        if (val === '2') return 'Apartment';
        if (val === '3') return 'Penthouse';
        return val || '—';
    };

    return (
        <div className="max-w-[1400px] mx-auto py-6 px-4 md:px-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
                        <span className="material-symbols-outlined text-blue-500 text-3xl">apartment</span>
                        Fotocasa Listings
                    </h1>
                    <p className="text-[#617589] mt-1">
                        {filtered.length} properties from Fotocasa
                    </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-72">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">search</span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by location, street, zip..."
                            className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 text-sm font-medium"
                    >
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price ↑</option>
                        <option value="price-desc">Price ↓</option>
                    </select>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Total Listings', value: fotocasaProperties.length, icon: 'home', color: 'blue' },
                    { label: 'Avg. Price', value: `€${fotocasaProperties.length > 0 ? Math.round(fotocasaProperties.reduce((s, p) => s + p.price, 0) / fotocasaProperties.length).toLocaleString() : 0}`, icon: 'euro', color: 'green' },
                    { label: 'Avg. Size', value: `${fotocasaProperties.length > 0 ? Math.round(fotocasaProperties.reduce((s, p) => s + p.sqft, 0) / fotocasaProperties.length) : 0} m²`, icon: 'square_foot', color: 'amber' },
                    { label: 'With Photos', value: fotocasaProperties.filter(p => p.images && p.images.length > 0).length, icon: 'photo_library', color: 'purple' },
                ].map((stat, i) => (
                    <div key={i} className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3`}>
                        <div className={`size-10 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/30 flex items-center justify-center`}>
                            <span className={`material-symbols-outlined text-${stat.color}-600 text-xl`}>{stat.icon}</span>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                            <p className="text-lg font-bold">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table List */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                {/* Table Header */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <div className="col-span-4">Property</div>
                    <div className="col-span-2">Location</div>
                    <div className="col-span-1 text-right">Price</div>
                    <div className="col-span-1 text-center">Size</div>
                    <div className="col-span-1 text-center">Beds</div>
                    <div className="col-span-1 text-center">Floor</div>
                    <div className="col-span-1 text-center">Condition</div>
                    <div className="col-span-1 text-center">Actions</div>
                </div>

                {/* Rows */}
                {filtered.length === 0 && (
                    <div className="p-12 text-center text-gray-400">
                        <span className="material-symbols-outlined text-5xl mb-3 block">search_off</span>
                        <p className="font-bold">No Fotocasa properties found</p>
                        <p className="text-sm mt-1">Try running the Fotocasa scraper from the Leads page.</p>
                    </div>
                )}

                {filtered.map((prop, idx) => (
                    <div
                        key={prop.id}
                        className={`grid grid-cols-1 md:grid-cols-12 gap-4 px-5 py-4 items-center border-b border-gray-100 dark:border-gray-800 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-50/30 dark:bg-gray-800/20'}`}
                    >
                        {/* Property Info - Image + Title + Description */}
                        <div className="col-span-4 flex items-center gap-3">
                            <div
                                className="size-14 rounded-lg bg-cover bg-center shrink-0 border border-gray-200 dark:border-gray-700"
                                style={{ backgroundImage: `url("${prop.imageUrl}")` }}
                            />
                            <div className="min-w-0">
                                <Link
                                    to={`/property/${prop.id}`}
                                    className="text-sm font-bold text-[#111418] dark:text-white hover:text-blue-600 transition-colors line-clamp-1"
                                >
                                    {prop.title}
                                </Link>
                                <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                                    {prop.description ? prop.description.substring(0, 80) + '...' : '—'}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 uppercase">
                                        {propertyTypeLabel(prop.propertyType)}
                                    </span>
                                    {prop.images && prop.images.length > 0 && (
                                        <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                                            <span className="material-symbols-outlined text-xs">photo</span>
                                            {prop.images.length}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="col-span-2 hidden md:block">
                            <p className="text-sm font-medium line-clamp-1">{prop.street || '—'}</p>
                            <p className="text-xs text-gray-500">{prop.zipCode ? `${prop.zipCode}` : ''} {prop.location || ''}</p>
                        </div>

                        {/* Price */}
                        <div className="col-span-1 text-right hidden md:block">
                            <p className="text-sm font-bold text-blue-600">€{prop.price.toLocaleString()}</p>
                            {prop.sqft > 0 && (
                                <p className="text-[10px] text-gray-400">€{Math.round(prop.price / prop.sqft).toLocaleString()}/m²</p>
                            )}
                        </div>

                        {/* Size */}
                        <div className="col-span-1 text-center hidden md:block">
                            <p className="text-sm font-semibold">{prop.sqft > 0 ? `${prop.sqft} m²` : '—'}</p>
                        </div>

                        {/* Beds */}
                        <div className="col-span-1 text-center hidden md:block">
                            <p className="text-sm font-semibold">{prop.beds > 0 ? prop.beds : '—'}</p>
                        </div>

                        {/* Floor */}
                        <div className="col-span-1 text-center hidden md:block">
                            <p className="text-sm font-semibold">{prop.floor || '—'}</p>
                        </div>

                        {/* Condition */}
                        <div className="col-span-1 text-center hidden md:block">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${prop.conservationStatus === '1' ? 'bg-green-100 text-green-700' :
                                prop.conservationStatus === '3' ? 'bg-blue-100 text-blue-700' :
                                    prop.conservationStatus === '2' ? 'bg-amber-100 text-amber-700' :
                                        'bg-gray-100 text-gray-500'
                                }`}>
                                {conservationLabel(prop.conservationStatus)}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="col-span-1 text-center hidden md:block">
                            <div className="flex flex-col items-center gap-1.5">
                                <Link
                                    to={`/contact/${prop.id}`}
                                    className="w-full h-8 px-2 bg-teal-500 hover:bg-teal-600 text-white rounded text-[10px] font-bold flex items-center justify-center gap-1 transition-all shadow-sm"
                                >
                                    <span className="material-symbols-outlined text-sm">send</span>
                                    CONTACT
                                </Link>
                                <div className="flex items-center justify-center gap-1">
                                    <Link
                                        to={`/property/${prop.id}`}
                                        className="size-7 rounded-lg flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900/30 text-gray-400 hover:text-blue-600 transition-colors"
                                        title="View Details"
                                    >
                                        <span className="material-symbols-outlined text-base">visibility</span>
                                    </Link>
                                    {prop.url && (
                                        <a
                                            href={prop.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="size-7 rounded-lg flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900/30 text-gray-400 hover:text-blue-600 transition-colors"
                                            title="View on Fotocasa"
                                        >
                                            <span className="material-symbols-outlined text-base">open_in_new</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Mobile layout */}
                        <div className="md:hidden flex flex-col gap-3 py-2 border-t border-gray-100 dark:border-gray-800 mt-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <span className="text-sm font-bold text-blue-600">€{prop.price.toLocaleString()}</span>
                                    <span className="text-xs text-gray-500">{prop.sqft > 0 ? `${prop.sqft} m²` : ''}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link
                                        to={`/property/${prop.id}`}
                                        className="text-xs font-bold text-blue-600 hover:underline"
                                    >
                                        Details
                                    </Link>
                                    {prop.url && (
                                        <a href={prop.url} target="_blank" className="text-xs font-bold text-gray-400">External</a>
                                    )}
                                </div>
                            </div>
                            <Link
                                to={`/contact/${prop.id}`}
                                className="w-full py-2 bg-teal-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2"
                            >
                                <span className="material-symbols-outlined text-sm">send</span>
                                Contact Lead (Mistral AI)
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            {filtered.length > 0 && (
                <div className="mt-4 text-center text-xs text-gray-400">
                    Showing {filtered.length} of {fotocasaProperties.length} Fotocasa listings
                </div>
            )}
        </div>
    );
};

export default FotocasaPage;
