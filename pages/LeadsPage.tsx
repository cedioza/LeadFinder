
import React, { useState, useMemo, useRef, useEffect } from 'react';
import PropertyCard from '../components/PropertyCard';
import { useLeads } from '../App';
import { Link } from 'react-router-dom';

interface FilterDropdownProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  icon?: string;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({ label, options, value, onChange, icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-10 items-center gap-x-2 rounded-lg px-4 shadow-sm transition-all duration-300 ${value !== options[0]
          ? 'bg-primary/20 border border-primary text-primary dark:bg-primary-dark/30 dark:text-primary-dark dark:border-primary-dark'
          : 'glass-morphic text-[#111418] dark:text-[#c6c6cd] hover:bg-white/40 dark:hover:bg-white/5'
          }`}
      >
        {icon && <span className="material-symbols-outlined text-[18px] opacity-70">{icon}</span>}
        <span className="text-sm font-semibold truncate max-w-[150px]">
          {value === options[0] ? label : value}
        </span>
        <span className={`material-symbols-outlined text-[18px] opacity-70 transition-transform ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
      </button>

      {isOpen && (
        <div className="absolute top-12 left-0 z-50 w-56 glass-morphic glass-card overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="p-2 flex flex-col gap-1">
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-bold transition-colors ${value === option
                  ? 'bg-primary dark:bg-primary-dark text-white dark:text-[#0b1326]'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-[#111418] dark:text-white'
                  }`}
              >
                {option}
                {value === option && <span className="material-symbols-outlined text-[18px]">check</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const KPICard = ({ label, value, trend, icon, accent = false }: { label: string, value: string | number, trend?: string, icon: string, accent?: boolean }) => (
  <div className={`flex flex-col gap-2 min-w-[200px] flex-1 p-5 glass-morphic glass-card pointer-events-auto hover:translate-y-[-2px] transition-transform duration-300 ${accent ? 'border-primary/40 dark:border-primary-dark/40' : ''}`}>
    <div className={`flex items-center gap-2 ${accent ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}>
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      <span className="text-[11px] font-black uppercase tracking-wider">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black text-[#111418] dark:text-white tracking-tight">{value}</span>
      {trend && <span className="text-xs font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-full">{trend}</span>}
    </div>
  </div>
);

const LeadsPage: React.FC = () => {
  const { properties, selectedPropertyIds, clearSelection } = useLeads();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [source, setSource] = useState('All Platforms');
  const [userType, setUserType] = useState('All Sellers');
  const [price, setPrice] = useState('Any Price');
  const [surface, setSurface] = useState('Any Size');
  const [rooms, setRooms] = useState('Any');
  const [idealistaOrder, setIdealistaOrder] = useState('relevance');
  const [fotocasaSorting, setFotocasaSorting] = useState('scoring');

  const sources = ['Todas las plataformas', 'Wallapop', 'Fotocasa', 'Idealista'];
  const userTypes = ['Todos los vendedores', 'Particular', 'Agencia'];
  const priceRanges = ['Cualquier precio', 'Menos de 300k€', '300k - 600k€', 'Más de 600k€'];
  const surfaceRanges = ['Cualquier tamaño', 'Menos de 50 m²', '50 - 100 m²', 'Más de 100 m²'];
  const roomCounts = ['Cualquier n°', '1+', '2+', '3+', '4+'];

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // Source filter
      if (source !== 'Todas las plataformas' && (!p.source || p.source !== source)) return false;

      // User Type filter
      const pTypeMapped = p.user_type === 'Agency' ? 'Agencia' : 'Particular';
      if (userType !== 'Todos los vendedores' && pTypeMapped !== userType) return false;

      // Price filter
      if (price === 'Menos de 300k€' && p.price >= 300000) return false;
      if (price === '300k - 600k€' && (p.price < 300000 || p.price > 600000)) return false;
      if (price === 'Más de 600k€' && p.price <= 600000) return false;

      // Surface filter (m2)
      if (surface === 'Menos de 50 m²' && p.sqft >= 50) return false;
      if (surface === '50 - 100 m²' && (p.sqft < 50 || p.sqft > 100)) return false;
      if (surface === 'Más de 100 m²' && p.sqft <= 100) return false;

      // Rooms filter
      if (rooms !== 'Cualquier n°') {
        const minRooms = parseInt(rooms.replace('+', ''));
        if (p.beds < minRooms) return false;
      }
      return true;
    });
  }, [properties, source, userType, price, surface, rooms]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-[#111418] dark:text-white tracking-tight">The Radar</h2>
          <p className="text-[#617589] dark:text-[#a9bad3] mt-2 font-medium">
            AI-driven market discovery. Curating your real estate pipeline in real-time.
          </p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0 items-center overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <div className="flex items-center glass-morphic glass-card p-1 gap-1">
            <select
              value={idealistaOrder}
              onChange={(e) => setIdealistaOrder(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-[#111418] dark:text-white focus:outline-none px-2 pr-6 appearance-none cursor-pointer"
              style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23617589%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.3c0%204.8%201.8%209%205.4%2012.5l133.2%20133.2a17.6%2017.6%200%200%200%2025%200L287%2094.8c3.5-3.5%205.4-7.8%205.4-12.5%200-4.8-1.9-9-5.4-12.5z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem top 50%', backgroundSize: '0.6rem auto' }}
            >
              <option value="relevance" className="dark:bg-[#111418]">Relevance</option>
              <option value="mostrecent" className="dark:bg-[#111418]">Most Recent</option>
              <option value="lowestprice" className="dark:bg-[#111418]">Lowest Price</option>
              <option value="highestprice" className="dark:bg-[#111418]">Highest Price</option>
            </select>
            <button
              onClick={async () => {
                const btn = document.getElementById('scrape-idealista-btn');
                if (btn) btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-sm">sync</span> <span class="hidden sm:inline">...</span>';
                try {
                  await fetch('/api/scrape/idealista', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ order: idealistaOrder })
                  });
                  window.location.reload();
                } catch (e) {
                  console.error(e);
                  if (btn) btn.innerHTML = '<span class="material-symbols-outlined text-sm">error</span>';
                }
              }}
              id="scrape-idealista-btn"
              className="flex items-center gap-1 px-3 py-2 rounded-md bg-[#ddf06b] dark:bg-[#cbf026] text-[#0b1326] font-bold text-xs hover:brightness-110 shadow-sm transition-all shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span> <span className="hidden sm:inline">Idealista</span>
            </button>
          </div>
          <div className="flex items-center glass-morphic glass-card p-1 gap-1">
            <select
              value={fotocasaSorting}
              onChange={(e) => setFotocasaSorting(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-[#111418] dark:text-white focus:outline-none px-2 pr-6 appearance-none cursor-pointer"
              style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23617589%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.3c0%204.8%201.8%209%205.4%2012.5l133.2%20133.2a17.6%2017.6%200%200%200%2025%200L287%2094.8c3.5-3.5%205.4-7.8%205.4-12.5%200-4.8-1.9-9-5.4-12.5z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem top 50%', backgroundSize: '0.6rem auto' }}
            >
              <option value="scoring" className="dark:bg-[#111418]">Scoring</option>
              <option value="latest" className="dark:bg-[#111418]">Latest</option>
              <option value="cheapest" className="dark:bg-[#111418]">Cheapest</option>
              <option value="mostexpensive" className="dark:bg-[#111418]">Most Expensive</option>
              <option value="biggest" className="dark:bg-[#111418]">Biggest</option>
              <option value="smallest" className="dark:bg-[#111418]">Smallest</option>
            </select>
            <button
              onClick={async () => {
                const btn = document.getElementById('scrape-fotocasa-btn');
                if (btn) btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-sm">sync</span> <span class="hidden sm:inline">...</span>';
                try {
                  await fetch('/api/scrape/fotocasa', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sorting: fotocasaSorting })
                  });
                  window.location.reload();
                } catch (e) {
                  console.error(e);
                  if (btn) btn.innerHTML = '<span class="material-symbols-outlined text-sm">error</span>';
                }
              }}
              id="scrape-fotocasa-btn"
              className="flex items-center gap-1 px-3 py-2 rounded-md bg-[#2563eb] text-white font-bold text-xs hover:bg-blue-600 shadow-sm transition-all shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span> <span className="hidden sm:inline">Fotocasa</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="flex gap-4 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        <KPICard label="Leads Encontrados" value={properties.length} trend="+12% esta semana" icon="radar" accent />
        <KPICard label="Precio Medio" value={Math.round(properties.reduce((a,b)=>a+b.price,0)/(properties.length||1)).toLocaleString() + " €"} icon="payments" />
        <KPICard label="Alta Prioridad (Subvalorado)" value={properties.filter(p => (p.aiEstimate - p.price) > 30000).length} trend="Ofertas calientes" icon="local_fire_department" />
        <KPICard label="Scrapers Activos" value="3 / 3" icon="precision_manufacturing" />
      </div>

      {/* Advanced Filters */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between glass-morphic glass-card p-4 lg:px-5 lg:py-3 mb-8 z-10 relative flex-wrap">
        <div className="flex gap-3 flex-wrap items-center w-full lg:w-auto flex-1">
          <FilterDropdown label="Platform" options={sources} value={source} onChange={setSource} icon="travel_explore" />
          <FilterDropdown label="Seller Type" options={userTypes} value={userType} onChange={setUserType} icon="person" />
          <div className="w-px h-6 bg-[#f0f2f4] dark:bg-[#38485d] hidden md:block mx-1"></div>
          <FilterDropdown label="Budget" options={priceRanges} value={price} onChange={setPrice} icon="account_balance_wallet" />
          <FilterDropdown label="Surface" options={surfaceRanges} value={surface} onChange={setSurface} icon="straighten" />
          <FilterDropdown label="Rooms" options={roomCounts} value={rooms} onChange={setRooms} icon="meeting_room" />
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#f0f2f4] dark:border-[#38485d]">
          <button
            onClick={() => {
              setSource('All Platforms');
              setUserType('All Sellers');
              setPrice('Any Price');
              setSurface('Any Size');
              setRooms('Any');
            }}
            className="flex h-9 items-center gap-x-2 rounded-lg text-[#617589] dark:text-[#a9bad3] hover:text-danger dark:hover:text-tertiary px-3 transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">filter_alt_off</span>
            <span className="text-sm font-bold hidden sm:inline">Reset</span>
          </button>
          
          <div className="flex items-center gap-1 bg-[#f0f2f4] dark:bg-[#111418] rounded-lg p-1 shrink-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-surface-high text-[#111418] dark:text-white shadow-sm' : 'text-[#617589] dark:text-[#a9bad3] hover:text-[#111418] dark:hover:text-white'}`}
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white dark:bg-surface-high text-[#111418] dark:text-white shadow-sm' : 'text-[#617589] dark:text-[#a9bad3] hover:text-[#111418] dark:hover:text-white'}`}
            >
              <span className="material-symbols-outlined text-[18px]">view_list</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold text-[#111418] dark:text-white">
          Viewing {filteredProperties.length} Matches
        </h3>
      </div>

      {filteredProperties.length > 0 ? (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6" : "flex flex-col gap-5"}>
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} layout={viewMode === 'list' ? 'horizontal' : 'vertical'} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center rounded-2xl bg-white/50 dark:bg-surface-dark/50 border border-dashed border-[#dbe0e6] dark:border-[#38485d]">
          <div className="bg-[#f0f2f4] dark:bg-surface-high size-20 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <span className="material-symbols-outlined text-4xl text-[#617589] dark:text-[#a9bad3]">travel_explore</span>
          </div>
          <h3 className="text-2xl font-black dark:text-white tracking-tight">No leads found</h3>
          <p className="text-[#617589] dark:text-[#a9bad3] max-w-sm mt-3 font-medium">Your current filters are too restrictive. Adjust them or run the scrapers to find new inventory.</p>
          <button
            onClick={() => {
              setSource('All Platforms');
              setUserType('All Sellers');
              setPrice('Any Price');
              setSurface('Any Size');
              setRooms('Any');
            }}
            className="mt-8 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white px-8 py-3 rounded-lg font-bold shadow-md hover:brightness-110 transition-all"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {filteredProperties.length > 0 && (
        <div className="mt-16 flex flex-col items-center gap-4">
          <button className="bg-white dark:bg-surface-dark text-[#111418] dark:text-white border border-[#f0f2f4] dark:border-transparent px-8 py-3 rounded-lg font-bold hover:bg-[#f0f2f4] dark:hover:bg-surface-high transition-colors shadow-sm">
            Load More Listings
          </button>
        </div>
      )}

      {/* Floating Bulk Send Bar */}
      {selectedPropertyIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full px-6 py-4 shadow-2xl flex items-center gap-6 z-50 backdrop-blur-md bg-white/90 dark:bg-gray-900/90 animate-fade-in-up">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
            <span className="material-symbols-outlined text-primary">bookmark</span> {selectedPropertyIds.length} seleccionados
          </span>
          <Link to="/automation" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1 shadow-md transition-all">
            <span className="material-symbols-outlined text-sm">send</span> Envío Masivo
          </Link>
          <button onClick={clearSelection} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default LeadsPage;
