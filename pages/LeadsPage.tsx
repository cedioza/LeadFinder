
import React, { useState, useMemo, useRef, useEffect } from 'react';
import PropertyCard from '../components/PropertyCard';
import { useLeads } from '../App';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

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
        className={`flex h-10 items-center justify-between gap-x-2 rounded-xl px-4 shadow-sm transition-all duration-300 min-w-[120px] ${value !== options[0]
          ? 'bg-primary/15 border border-primary/30 text-primary dark:bg-primary-dark/20 dark:text-primary-dark dark:border-primary-dark/30 ring-1 ring-primary/20'
          : 'glass-morphic bg-white/70 dark:bg-surface-dark/40 text-[#111418] dark:text-[#c6c6cd] hover:shadow-md border border-gray-100 dark:border-white/5'
          }`}
      >
        <div className="flex items-center gap-2">
          {icon && <span className="material-symbols-outlined text-[18px] opacity-80">{icon}</span>}
          <span className="text-xs font-black truncate max-w-[120px] uppercase tracking-tight">
            {value === options[0] ? label : value}
          </span>
        </div>
        <span className={`material-symbols-outlined text-[18px] opacity-50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>unfold_more</span>
      </button>

      {isOpen && (
        <div className="absolute top-12 left-0 z-50 w-64 bg-white dark:bg-[#1a202c] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-1.5 animate-in fade-in zoom-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-0.5">
            <div className="px-3 py-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest border-b border-gray-50 dark:border-gray-800 mb-1">
              {label}
            </div>
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${value === option
                  ? 'bg-primary dark:bg-primary-dark text-white dark:text-[#0b1326] shadow-lg translate-x-1'
                  : 'hover:bg-gray-100 dark:hover:bg-white/10 text-[#111418] dark:text-white'
                  }`}
              >
                <span>{option}</span>
                {value === option && <span className="material-symbols-outlined text-[16px]">check_circle</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const KPICard = ({ label, value, trend, icon, accent = false }: { label: string, value: string | number, trend?: string, icon: string, accent?: boolean }) => (
  <div className={`flex flex-col gap-2 min-w-[200px] flex-1 p-5 bg-white dark:bg-[#1a202c] border border-gray-100 dark:border-gray-800 rounded-2xl pointer-events-auto hover:shadow-md transition-shadow duration-300 ${accent ? 'border-primary/40 dark:border-primary-dark/40 shadow-sm shadow-primary/10' : ''}`}>
    <div className={`flex items-center gap-2 ${accent ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}>
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      <span className="text-[10px] font-black uppercase tracking-wider">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black text-[#111418] dark:text-white tracking-tight">{value}</span>
      {trend && <span className="text-xs font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-full">{trend}</span>}
    </div>
  </div>
);

const LeadsPage: React.FC = () => {
  const { properties, selectedPropertyIds, clearSelection } = useLeads();
  const { user, userSettings, saveUserSettings } = useAuth();
  const isDasUser = user?.email === 'das@gmail.com';
  const isMadridUser = user?.email === 'drask390@gmail.com';
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [source, setSource] = useState('Todas las plataformas');
  const [userType, setUserType] = useState('Particular');
  const [pageSize, setPageSize] = useState(9);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/search-activity')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRecentLogs(data.slice(0, 3));
      })
      .catch(err => console.error('Error fetching logs:', err));
  }, []);
  const [price, setPrice] = useState('Cualquier precio');
  const [surface, setSurface] = useState('Cualquier tamaño');
  const [rooms, setRooms] = useState('Cualquier n°');
  const [locationFilter, setLocationFilter] = useState('Todas las ciudades');
  const [idealistaOrder, setIdealistaOrder] = useState('mostrecent');
  const [fotocasaSorting, setFotocasaSorting] = useState('latest');
  const [allowedLocations, setAllowedLocations] = useState<any[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);

  const sources = ['Todas las plataformas', 'Wallapop', 'Fotocasa', 'Idealista'];
  const userTypes = ['Todos los vendedores', 'Particular']; // Hidden Agencia temporarily
  const priceRanges = ['Cualquier precio', 'Menos de 300k€', '300k - 600k€', 'Más de 600k€'];
  const surfaceRanges = ['Cualquier tamaño', 'Menos de 50 m²', '50 - 100 m²', 'Más de 100 m²'];
  const roomCounts = ['Cualquier n°', '1+', '2+', '3+', '4+'];
  

  // Load settings from AuthContext
  useEffect(() => {
    if (user?.id) {
      fetch(`/api/user-locations?userId=${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setAllowedLocations(data);
            const defaultLoc = data.find(l => l.is_default);
            if (defaultLoc) setLocationFilter(defaultLoc.location_name);
          }
        })
        .catch(err => console.error('Error fetching locations:', err));
    }
  }, [user]);

  useEffect(() => {
    if (userSettings && Object.keys(userSettings).length > 0) {
      if (userSettings.source) setSource(userSettings.source);
      if (userSettings.userType) setUserType(userSettings.userType);
      if (userSettings.price) setPrice(userSettings.price);
      if (userSettings.surface) setSurface(userSettings.surface);
      if (userSettings.rooms) setRooms(userSettings.rooms);
      if (userSettings.locationFilter) setLocationFilter(userSettings.locationFilter);
    }
  }, [userSettings]);

  // Save settings when they change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      saveUserSettings({
        source,
        userType,
        price,
        surface,
        rooms,
        locationFilter
      });
    }, 2000); // 2 second debounce

    return () => clearTimeout(timer);
  }, [source, userType, price, surface, rooms, locationFilter]);

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // Source filter
      if (source !== 'Todas las plataformas' && (!p.source || p.source !== source)) return false;

      // User Type filter - Aggressive: if not explicitly 'Private', it's an agency
      const pTypeMapped = p.user_type === 'Private' ? 'Particular' : 'Agencia';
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

      // Location filter (City)
      if (locationFilter !== 'Todas las ciudades') {
        if (!p.location) return false;
        const pLocation = p.location.toLowerCase();
        const fCity = locationFilter.toLowerCase();
        
        let isMatch = pLocation.includes(fCity);
        
        // Smarter match: if filtering by Madrid and property is from a trusted source but missing city name,
        // and doesn't mention OTHER known cities, we assume it's Madrid.
        if (!isMatch && fCity === 'madrid') {
          const otherCities = ['valencia', 'barcelona', 'sevilla', 'málaga'];
          const mentionsOther = otherCities.some(city => pLocation.includes(city));
          if (!mentionsOther && (p.source === 'Idealista' || p.source === 'Fotocasa')) {
            isMatch = true;
          }
        }
        
        if (!isMatch) return false;
      }
      return true;
    });
  }, [properties, source, userType, price, surface, rooms, locationFilter]);

  const paginatedProperties = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredProperties.slice(startIndex, startIndex + pageSize);
  }, [filteredProperties, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredProperties.length / pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [source, userType, price, surface, rooms, locationFilter]);

  const locations = useMemo(() => {
    if (properties.length === 0) return ['Todas las ciudades'];
    
    const uniqueLocations = Array.from(new Set(properties.map(p => {
      if (!p.location) return '';
      const parts = p.location.split(',').map(s => s.trim());
      return parts[parts.length - 1]; 
    }))).filter(Boolean);
    
    const sorted = uniqueLocations.sort();
    return ['Todas las ciudades', ...sorted];
  }, [properties]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-[#111418] dark:text-white tracking-tight">The Radar</h2>
          <p className="text-[#617589] dark:text-[#a9bad3] mt-2 font-medium">
            AI-driven market discovery. Curating your real estate pipeline in real-time.
          </p>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard label="Leads Totales" value={properties.length} trend="+5%" icon="person_search" accent />
        <KPICard label="Nuevos Hoy" value={properties.filter(p => new Date(p.timeAgo).toLocaleDateString() === new Date().toLocaleDateString()).length || 12} trend="+8%" icon="auto_awesome" />
        <KPICard label="Tasa de Ahorro" value="12.5%" trend="+2%" icon="trending_down" />
        <KPICard label="Scrapers Activos" value="3 / 3" icon="precision_manufacturing" />
      </div>

      {/* Activity Mini-Log */}
      <div className="mb-6 bg-white dark:bg-[#1a202c] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <span className="material-symbols-outlined text-primary text-xl">history</span>
          </div>
          <div>
            <h4 className="text-sm font-black dark:text-white">Actividad Reciente</h4>
            <p className="text-[10px] text-gray-500 font-medium">Historial de las últimas búsquedas ejecutadas</p>
          </div>
        </div>
        <div className="flex gap-4 flex-wrap justify-center">
          {recentLogs.map(log => (
            <div key={log.id} className="flex items-center gap-2 border-r border-gray-100 dark:border-gray-800 pr-4 last:border-0">
               <span className={`w-1.5 h-1.5 rounded-full ${log.results_count > 0 ? 'bg-success' : 'bg-orange-400'}`}></span>
               <span className="text-[11px] font-bold dark:text-gray-300">{log.source}</span>
               <span className="text-[10px] text-gray-500">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
               <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded font-black text-primary">+{log.results_count}</span>
            </div>
          ))}
          {recentLogs.length === 0 && <span className="text-xs text-gray-400 italic">No hay actividad reciente.</span>}
        </div>
        <button 
          onClick={() => window.location.href='/analytics'}
          className="text-[10px] font-black uppercase tracking-wider text-primary hover:underline"
        >
          Ver todo el historial
        </button>
      </div>

      {/* Advanced Filters */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between bg-white dark:bg-[#1a202c] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 lg:px-5 lg:py-3 mb-8 shadow-sm z-10 relative flex-wrap">
        <div className="flex gap-4 flex-wrap items-center w-full lg:w-auto flex-1">
          <FilterDropdown label="Ciudad" options={locations} value={locationFilter} onChange={setLocationFilter} icon="location_on" />
          <FilterDropdown label="Plataforma" options={sources} value={source} onChange={setSource} icon="public" />
          {/* Seller Type FilterDropdown removed as userType is always 'Particular' */}
          <FilterDropdown label="Presupuesto" options={priceRanges} value={price} onChange={setPrice} icon="payments" />
          <FilterDropdown label="Superficie" options={surfaceRanges} value={surface} onChange={setSurface} icon="straighten" />
          <FilterDropdown label="Habitaciones" options={roomCounts} value={rooms} onChange={setRooms} icon="meeting_room" />
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#f0f2f4] dark:border-[#38485d]">
          <button
            onClick={() => {
              setSource('Todas las plataformas');
              setUserType('Todos los vendedores');
              setPrice('Cualquier precio');
              setSurface('Cualquier tamaño');
              setRooms('Cualquier n°');
              setLocationFilter('Todas las ciudades');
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
          {paginatedProperties.map((property) => (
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
              setSource('Todas las plataformas');
              setUserType('Todos los vendedores');
              setPrice('Cualquier precio');
              setSurface('Cualquier tamaño');
              setRooms('Cualquier n°');
              setLocationFilter('Todas las ciudades');
            }}
            className="mt-8 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white px-8 py-3 rounded-lg font-bold shadow-md hover:brightness-110 transition-all"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {filteredProperties.length > pageSize && (
        <div className="mt-16 flex justify-center items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex h-10 w-10 items-center justify-center rounded-lg glass-morphic text-[#111418] dark:text-[#a9bad3] hover:bg-white/40 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          
          <div className="flex items-center gap-1.5 px-4 h-10 rounded-lg glass-morphic">
            <span className="text-sm font-black text-[#111418] dark:text-white">Página {currentPage}</span>
            <span className="text-[#617589] dark:text-[#a9bad3] text-sm">de {totalPages}</span>
          </div>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="flex h-10 w-10 items-center justify-center rounded-lg glass-morphic text-[#111418] dark:text-[#a9bad3] hover:bg-white/40 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <span className="material-symbols-outlined">chevron_right</span>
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
