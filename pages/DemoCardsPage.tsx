import React from 'react';
import { useLeads } from '../App';
import { Property } from '../types';

const DemoCardsPage: React.FC = () => {
  const { properties } = useLeads();
  const sampleProperty: Property = properties[0] || {
    id: 'demo-1',
    title: 'Solitude Luxury Villa',
    location: 'Bel Air, Los Angeles',
    price: 12500000,
    aiEstimate: 13200000,
    sqft: 10400,
    beds: 6,
    baths: 7,
    timeAgo: 'Listed 2 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80',
    images: [],
    source: 'Idealista',
    description: 'A masterpiece of contemporary architecture with glass facades and infinite pool.',
    user_type: 'Agency'
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-in fade-in duration-500 overflow-x-hidden">
      <div className="mb-12">
        <h2 className="text-4xl font-extrabold text-[#111418] dark:text-white tracking-tight">Layout Sandbox</h2>
        <p className="text-[#617589] dark:text-[#a9bad3] mt-2">
          Comparativa local en vivo de diseños alternativos para tarjetas de propiedades.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* --- DESIGN 1: IMMERSIVE OVERLAY --- */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-black uppercase text-[#617589] dark:text-[#a9bad3] tracking-widest pl-2">Design 1: Overlay</span>
          <div className="glass-morphic glass-card rounded-2xl overflow-hidden aspect-[3/4] relative group cursor-pointer shadow-lg">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
              style={{ backgroundImage: `url(${sampleProperty.imageUrl})` }}
            />
            {/* dark overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            
            {/* Floating Top Chip */}
            <div className="absolute top-4 left-4 glass-morphic bg-white/10 backdrop-blur-xl border border-white/20 px-3 py-1.5 rounded-full">
              <span className="text-xs font-black text-white">$ {sampleProperty.price.toLocaleString()}</span>
            </div>

            {/* Bottom Glass Panel */}
            <div className="absolute bottom-4 inset-x-4 p-4 glass-morphic bg-white/10 backdrop-blur-xl border border-white/10 rounded-xl flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white truncate">{sampleProperty.title}</h3>
              <p className="text-white/70 text-xs truncate">{sampleProperty.location}</p>
              
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1 text-white/90 text-xs">
                  <span className="material-symbols-outlined text-[16px]">bed</span>
                  <span>{sampleProperty.beds}</span>
                </div>
                <div className="flex items-center gap-1 text-white/90 text-xs border-l border-white/20 pl-3">
                  <span className="material-symbols-outlined text-[16px]">square_foot</span>
                  <span>{sampleProperty.sqft} sqft</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- DESIGN 2: METRIC DENSE --- */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-black uppercase text-[#617589] dark:text-[#a9bad3] tracking-widest pl-2">Design 2: Metric Dense</span>
          <div className="glass-morphic glass-card p-5 flex flex-col gap-4 shadow-lg hover:translate-y-[-4px] transition-transform duration-300">
            {/* AI Top Bar */}
            <div className="flex justify-between items-center bg-success/10 border border-success/20 rounded-xl p-3 backdrop-blur-md">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-success text-[16px]">auto_awesome</span>
                <span className="text-[11px] font-black text-success uppercase tracking-wider">AI Yield</span>
              </div>
              <span className="text-sm font-black text-success">+4.8%</span>
            </div>

            {/* Center Image */}
            <div 
              className="aspect-video rounded-xl bg-cover bg-center shadow-inner"
              style={{ backgroundImage: `url(${sampleProperty.imageUrl})` }}
            />

            {/* Info and Grid */}
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-black text-[#111418] dark:text-white">${sampleProperty.price.toLocaleString()}</span>
              <h3 className="text-sm font-bold text-[#617589] dark:text-[#a9bad3] truncate">{sampleProperty.title}</h3>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#f0f2f4] dark:border-white/5 pt-3">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-[#617589] dark:text-[#a9bad3] uppercase">Lot Size</span>
                <span className="text-xs font-bold dark:text-white">{sampleProperty.sqft} sqft</span>
              </div>
              <div className="flex flex-col border-l border-[#f0f2f4] dark:border-white/5 pl-3">
                <span className="text-[9px] font-black text-[#617589] dark:text-[#a9bad3] uppercase">Beds / Baths</span>
                <span className="text-xs font-bold dark:text-white">{sampleProperty.beds}bd / {sampleProperty.baths}ba</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- DESIGN 3: EDITORIAL --- */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-black uppercase text-[#617589] dark:text-[#a9bad3] tracking-widest pl-2">Design 3: Editorial</span>
          <div className="glass-morphic glass-card p-6 flex flex-col gap-5 shadow-lg group cursor-pointer hover:bg-white/80 dark:hover:bg-white/5 transition-colors">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#617589] dark:text-primary-dark uppercase">The Signature Collection</span>
            
            <div className="flex flex-col gap-1">
              <span className="text-4xl font-extralight tracking-tight text-[#111418] dark:text-white">${sampleProperty.price.toLocaleString()}</span>
            </div>

            <div className="relative aspect-[4/3] rounded-sm overflow-hidden mt-2">
              <div 
                className="absolute inset-0 bg-cover bg-center filter saturate-50 group-hover:saturate-100 transition-all duration-500"
                style={{ backgroundImage: `url(${sampleProperty.imageUrl})` }}
              />
            </div>

            <p className="text-sm italic text-gray-600 dark:text-gray-400 font-serif leading-relaxed line-clamp-2">
              "{sampleProperty.description || 'A symphony of glass and stone defining a new era of coastal minimalism.'}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoCardsPage;
