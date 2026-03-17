
import React, { useState, useMemo, useRef, useEffect } from 'react';
import PropertyCard from '../components/PropertyCard';
import { useLeads } from '../App';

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
        className={`flex h-9 items-center gap-x-2 rounded-lg border px-4 transition-all ${value !== options[0]
          ? 'bg-primary/10 border-primary text-primary shadow-sm'
          : 'bg-white dark:bg-[#202936] border-[#f0f2f4] dark:border-[#2a343e] hover:border-primary'
          }`}
      >
        {icon && <span className="material-symbols-outlined text-lg">{icon}</span>}
        <span className="text-sm font-semibold truncate max-w-[150px]">
          {value === options[0] ? label : value}
        </span>
        <span className={`material-symbols-outlined text-lg transition-transform ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
      </button>

      {isOpen && (
        <div className="absolute top-11 left-0 z-50 w-56 bg-white dark:bg-[#1a222c] border border-[#f0f2f4] dark:border-[#2a343e] rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="p-2 flex flex-col gap-1">
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${value === option
                  ? 'bg-primary text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-[#111418] dark:text-gray-300'
                  }`}
              >
                {option}
                {value === option && <span className="material-symbols-outlined text-base">check</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const LeadsPage: React.FC = () => {
  const { properties } = useLeads();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [source, setSource] = useState('All Platforms');
  const [price, setPrice] = useState('Any Price');
  const [surface, setSurface] = useState('Any Size');
  const [rooms, setRooms] = useState('Any');

  const sources = ['All Platforms', 'Wallapop', 'Fotocasa'];
  const priceRanges = ['Any Price', 'Under $300k', '$300k - $600k', 'Over $600k'];
  const surfaceRanges = ['Any Size', 'Under 500 sqft', '500 - 1000 sqft', 'Over 1000 sqft'];
  const roomCounts = ['Any', '1+', '2+', '3+', '4+'];

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // Source filter
      if (source !== 'All Platforms' && p.source !== source) return false;

      // Price filter
      if (price === 'Under $300k' && p.price >= 300000) return false;
      if (price === '$300k - $600k' && (p.price < 300000 || p.price > 600000)) return false;
      if (price === 'Over $600k' && p.price <= 600000) return false;

      // Surface filter (sqft)
      if (surface === 'Under 500 sqft' && p.sqft >= 500) return false;
      if (surface === '500 - 1000 sqft' && (p.sqft < 500 || p.sqft > 1000)) return false;
      if (surface === 'Over 1000 sqft' && p.sqft <= 1000) return false;

      // Rooms filter
      const count = parseInt(rooms[0]) || 0;
      if (rooms !== 'Any' && p.beds < count) return false;

      return true;
    });
  }, [properties, source, price, surface, rooms]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 px-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#111418] dark:text-white">The Radar: Private Seller Listings</h2>
          <p className="text-[#617589] dark:text-[#9ca3af] mt-1">
            Found {filteredProperties.length} leads
            {source !== 'All Platforms' && ` in ${source}`}
            {price !== 'Any Price' && ` matching budget`}
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <div className="flex gap-2">
            <button
              onClick={async () => {
                const token = window.prompt("Por favor, introduce tu API Token de Apify para ejecutar Wallapop:");
                if (!token) return; // User cancelled or left it blank

                const btn = document.getElementById('scrape-wallapop-btn');
                if (btn) btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-lg">sync</span> Scraping...';
                try {
                  await fetch('/api/scrape/wallapop', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token })
                  });
                  window.location.reload();
                } catch (e) {
                  console.error(e);
                  if (btn) btn.innerHTML = '<span class="material-symbols-outlined text-lg">error</span> Failed';
                }
              }}
              id="scrape-wallapop-btn"
              className="flex items-center gap-2 p-2 rounded-lg bg-[#13C1AC] text-white font-bold text-sm hover:brightness-110 shadow-md transition-all whitespace-nowrap px-4"
            >
              <span className="material-symbols-outlined text-lg">refresh</span> Run Wallapop
            </button>
            <button
              onClick={async () => {
                const btn = document.getElementById('scrape-fotocasa-btn');
                if (btn) btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-lg">sync</span> Scraping...';
                try {
                  await fetch('/api/scrape/fotocasa', { method: 'POST' });
                  window.location.reload();
                } catch (e) {
                  console.error(e);
                  if (btn) btn.innerHTML = '<span class="material-symbols-outlined text-lg">error</span> Failed';
                }
              }}
              id="scrape-fotocasa-btn"
              className="flex items-center gap-2 p-2 rounded-lg bg-blue-600 text-white font-bold text-sm hover:brightness-110 shadow-md transition-all whitespace-nowrap px-4"
            >
              <span className="material-symbols-outlined text-lg">refresh</span> Run Fotocasa
            </button>
          </div>

          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg border transition-all ${viewMode === 'grid' ? 'bg-primary text-white border-primary shadow-md' : 'bg-white dark:bg-[#202936] border-[#f0f2f4] dark:border-[#2a343e] hover:bg-gray-50 dark:hover:bg-gray-800'}`}
          >
            <span className="material-symbols-outlined">grid_view</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg border transition-all ${viewMode === 'list' ? 'bg-primary text-white border-primary shadow-md' : 'bg-white dark:bg-[#202936] border-[#f0f2f4] dark:border-[#2a343e] hover:bg-gray-50 dark:hover:bg-gray-800'}`}
          >
            <span className="material-symbols-outlined">view_list</span>
          </button>
        </div>
      </div>

      <div className="flex gap-3 px-2 py-4 flex-wrap border-b border-[#f0f2f4] dark:border-[#2a343e] mb-6">
        <FilterDropdown label="Platform" options={sources} value={source} onChange={setSource} icon="travel_explore" />
        <FilterDropdown label="Price Range" options={priceRanges} value={price} onChange={setPrice} icon="payments" />
        <FilterDropdown label="Surface" options={surfaceRanges} value={surface} onChange={setSurface} icon="square_foot" />
        <FilterDropdown label="Rooms" options={roomCounts} value={rooms} onChange={setRooms} icon="bed" />

        <button
          onClick={() => {
            setSource('All Platforms');
            setPrice('Any Price');
            setSurface('Any Size');
            setRooms('Any');
          }}
          className="flex h-9 items-center gap-x-2 rounded-lg text-[#617589] hover:text-danger px-4 transition-colors ml-auto"
        >
          <span className="material-symbols-outlined text-lg">filter_alt_off</span>
          <span className="text-sm font-bold">Clear All</span>
        </button>
      </div>

      {filteredProperties.length > 0 ? (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2" : "flex flex-col gap-4 p-2"}>
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} layout={viewMode === 'list' ? 'horizontal' : 'vertical'} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="bg-gray-100 dark:bg-gray-800 size-20 rounded-full flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-4xl text-[#617589]">search_off</span>
          </div>
          <h3 className="text-xl font-bold dark:text-white">No properties found</h3>
          <p className="text-[#617589] max-w-xs mt-2">Try adjusting your filters or search criteria to find matching results.</p>
          <button
            onClick={() => {
              setSource('All Platforms');
              setPrice('Any Price');
              setSurface('Any Size');
              setRooms('Any');
            }}
            className="mt-6 text-primary font-bold hover:underline"
          >
            Reset all filters
          </button>
        </div>
      )}

      <div className="mt-12 flex flex-col items-center gap-4">
        <button className="bg-white dark:bg-[#1a222c] text-[#111418] dark:text-white border border-[#f0f2f4] dark:border-[#2a343e] px-8 py-3 rounded-lg font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Load More Results
        </button>
        <p className="text-sm text-[#617589] dark:text-[#9ca3af]">Viewing {filteredProperties.length} listings</p>
      </div>
    </div>
  );
};

export default LeadsPage;
