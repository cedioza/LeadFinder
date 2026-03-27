import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../types';
import { useLeads } from '../App';
import GeneratedImage from './GeneratedImage';

interface PropertyCardProps {
  property: Property;
  layout?: 'vertical' | 'horizontal';
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, layout = 'vertical' }) => {
  const { interestProperty, discardProperty, selectedPropertyIds, toggleSelectProperty } = useLeads();
  const isSelected = selectedPropertyIds.includes(property.id);

  const diff = property.aiEstimate - property.price;
  const isUnderpriced = diff > 0;
  const underpricedPercent = ((diff / property.aiEstimate) * 100).toFixed(1);

  const isAgency = property.user_type !== 'Private';
  const agencyTag = isAgency ? 'Agencia' : 'Particular';

  if (layout === 'horizontal') {
    return (
      <div className="glass-morphic glass-card overflow-hidden hover:scale-[1.01] transition-all duration-300 flex flex-row h-48 group shadow-md">
        <Link to={`/property/${property.id}`} className="w-1/3 shrink-0 relative overflow-hidden">
          {property.imageUrl ? (
            <div
              className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
              style={{ backgroundImage: `url("${property.imageUrl}")` }}
            />
          ) : (
            <GeneratedImage title={property.title} />
          )}
          <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
            {property.badge && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-orange-500 text-white uppercase tracking-wider shadow-md">
                {property.badge}
              </span>
            )}
            <div className="flex gap-1">
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shadow-md ${isAgency ? 'bg-blue-600/90 text-white' : 'bg-[#cbf026] text-[#0b1326]'}`}>
                {agencyTag}
              </span>
              {property.location && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white uppercase tracking-wider shadow-md flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[10px]">location_on</span>
                  {(() => {
                    const knownCities = ['Madrid', 'Valencia', 'Barcelona', 'Sevilla', 'Málaga'];
                    const found = knownCities.find(city => property.location.toLowerCase().includes(city.toLowerCase()));
                    if (found) return found;
                    return property.location.split(',').pop()?.trim() || 'Desconocido';
                  })()}
                </span>
              )}
            </div>
          </div>
        </Link>

        <div className="p-4 flex flex-col flex-grow min-w-0">
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-base font-bold text-[#111418] dark:text-white truncate pr-2">{property.title}</h3>
            <span className="text-base font-bold text-primary dark:text-primary-dark">€{property.price.toLocaleString()}</span>
          </div>
          <p className="text-gray-500 text-xs truncate mb-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">map</span>
            {property.location || 'Ubicación'}
          </p>

          <div className="flex gap-3 text-[#617589] dark:text-[#a9bad3] text-xs mb-3">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">square_foot</span>
              <span>{property.sqft} m²</span>
            </div>
            <div className="flex items-center gap-1 border-l border-[#f0f2f4] dark:border-[#38485d] pl-2">
              <span className="material-symbols-outlined text-[16px]">bed</span>
              <span>{property.beds} Hab</span>
            </div>
          </div>

          <div className="bg-success/5 dark:bg-success/10 border border-success/10 rounded-lg p-2 mb-3 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-success text-[12px]">auto_awesome</span>
              <span className="text-[10px] font-bold text-success uppercase">Análisis IA</span>
            </div>
            <span className="text-[10px] font-bold text-success">
              {isUnderpriced ? `~${underpricedPercent}% por debajo` : 'Valor justo'}
            </span>
          </div>

          <div className="flex gap-2 mt-auto">
            {property.url && (
              <a href={property.url} target="_blank" rel="noopener noreferrer" className="size-8 flex items-center justify-center bg-[#f0f2f4] dark:bg-gray-800 text-[#111418] dark:text-white rounded-lg hover:text-primary transition-colors" title="Abrir enlace">
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              </a>
            )}
            <button onClick={(e) => { e.preventDefault(); interestProperty(property.id); }} className="flex-1 flex items-center justify-center gap-1 bg-primary text-white py-1 rounded-lg font-bold text-xs shadow-sm hover:brightness-110 transition-all">
              Guardar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- VERTICAL LOGIC (Design 1: Overlay) ---
  return (
    <div className={`glass-morphic glass-card rounded-2xl overflow-hidden aspect-[3/4] relative group cursor-pointer shadow-lg hover:translate-y-[-4px] transition-all duration-500 ${isSelected ? 'ring-2 ring-primary border-primary' : ''}`}>
      <Link to={`/property/${property.id}`} className="absolute inset-0 block">
        <div 
          className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
          style={{ backgroundImage: `url(${property.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80'})` }}
        />
        {/* dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
      </Link>
      
      {/* Floating Checkbox */}
      <div className="absolute top-4 left-4 z-20" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelectProperty(property.id)}
          className="size-5 rounded-md border-white/30 text-primary focus:ring-primary bg-white/10 backdrop-blur-md cursor-pointer shadow-md"
        />
      </div>

      {/* Floating Top Left: Price & City */}
      <div className="absolute top-4 left-4 flex flex-col gap-1 z-20">
        <div className="glass-morphic bg-white/10 backdrop-blur-xl border border-white/20 px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md">
          <span className="text-xs font-black text-white">€{property.price.toLocaleString()}</span>
        </div>
        {property.location && (
          <div className="glass-morphic bg-black/60 backdrop-blur-md border border-white/10 px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm self-start">
            <span className="material-symbols-outlined text-[12px] text-white">location_on</span>
            <span className="text-[10px] font-bold text-white uppercase tracking-tight">
              {(() => {
                const knownCities = ['Madrid', 'Valencia', 'Barcelona', 'Sevilla', 'Málaga'];
                const found = knownCities.find(city => property.location.toLowerCase().includes(city.toLowerCase()));
                if (found) return found;
                return property.location.split(',').pop()?.trim() || 'Desconocido';
              })()}
            </span>
          </div>
        )}
      </div>

      {/* Floating Top Right: Tags */}
      <div className="absolute top-4 right-4 flex flex-col gap-1 items-end">
        {property.badge && (
          <span className="text-[10px] font-bold px-2 py-1 rounded bg-orange-500 text-white uppercase tracking-wider backdrop-blur-sm shadow-md">
            {property.badge}
          </span>
        )}
        <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider backdrop-blur-sm shadow-md ${isAgency ? 'bg-blue-600/80 text-white' : 'bg-[#cbf026] text-[#0b1326]'}`}>
          {agencyTag}
        </span>
      </div>

      {/* Bottom Glass Panel */}
      <div className="absolute bottom-4 inset-x-4 p-4 glass-morphic bg-white/10 backdrop-blur-xl border border-white/10 rounded-xl flex flex-col gap-2 pointer-events-auto">
        <Link to={`/property/${property.id}`}>
          <h3 className="text-base font-bold text-white truncate hover:underline">{property.title}</h3>
          <p className="text-white/70 text-xs truncate flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">map</span>
            {property.location || 'Ubicación'}
          </p>
        </Link>
        
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-1 text-white/90 text-xs">
            <span className="material-symbols-outlined text-[16px]">bed</span>
            <span>{property.beds} Hab</span>
          </div>
          <div className="flex items-center gap-1 text-white/90 text-xs border-l border-white/20 pl-3">
            <span className="material-symbols-outlined text-[16px]">square_foot</span>
            <span>{property.sqft} m²</span>
          </div>
          {isUnderpriced && (
            <div className="ml-auto flex items-center gap-0.5 bg-success/30 border border-success/20 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full backdrop-blur-md">
              <span className="material-symbols-outlined text-[12px]">auto_awesome</span>
              <span>-{underpricedPercent}%</span>
            </div>
          )}
        </div>

        {/* Action Buttons Row */}
        <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
          {property.url && (
            <a 
              href={property.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="size-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/10" 
              title="Abrir original"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            </a>
          )}
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); interestProperty(property.id); }} 
            className="flex-1 flex items-center justify-center gap-1 bg-[#cbf026] text-[#0b1326] py-1.5 rounded-lg font-bold text-xs hover:brightness-110 transition-all shadow-md"
          >
            <span className="material-symbols-outlined text-[16px]">bookmark</span> Save to CRM
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); discardProperty(property.id); }} 
            className="size-8 flex items-center justify-center bg-white/10 hover:bg-red-500/30 text-white/70 hover:text-white rounded-lg transition-colors border border-white/10"
            title="Discard"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
