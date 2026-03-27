
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

interface AllowedLocation {
  id: string;
  location_name: string;
  fotocasa_id: string;
  idealista_id: string;
  is_default: boolean;
}

const ScraperAdminPage: React.FC = () => {
  const { user } = useAuth();
  const [locations, setLocations] = useState<AllowedLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [source, setSource] = useState<'idealista' | 'fotocasa'>('idealista');
  const [debugOutput, setDebugOutput] = useState<string>('');

  // 1. Authorization Check
  if (user?.email !== 'drask390@gmail.com') {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    fetch(`/api/admin/locations`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setLocations(data);
          const def = data.find(l => l.is_default) || data[0];
          if (def) setSelectedLocation(def.location_name);
        }
      })
      .catch(err => console.error("Error fetching locations:", err));
  }, []);

  const runTestScrape = async () => {
    setLoading(true);
    setResults([]);
    setDebugOutput('Iniciando prueba de scraping...');

    const locData = locations.find(l => l.location_name === selectedLocation);
    if (!locData) {
      setDebugOutput('Error: Ubicación no encontrada.');
      setLoading(false);
      return;
    }

    const endpoint = `/api/scrape/${source}`;
    const payload = {
      location: selectedLocation,
      locationId: source === 'idealista' ? locData.idealista_id : locData.fotocasa_id,
      order: 'mostrecent',
      dryRun: true // We'll handle this in the backend
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setDebugOutput(data.output || 'Scrape completado.');
      
      // If we implemented an actual "preview" results return, we'd set it here
      // For now, let's just show the output logs
    } catch (err: any) {
      setDebugOutput(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-[#111418] dark:text-white mb-2">Scraper Admin Panel</h1>
        <p className="text-gray-500 dark:text-gray-400">Validate real-time API feeds and geographic data ingestion.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-[#1a202c] border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 dark:text-white">Configuración del Test</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Plataforma</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSource('idealista')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${source === 'idealista' ? 'bg-[#ddf06b] text-black shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}
                  >
                    Idealista
                  </button>
                  <button 
                    onClick={() => setSource('fotocasa')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${source === 'fotocasa' ? 'bg-primary text-white shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}
                  >
                    Fotocasa
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Ubicación (Leads Allowed)</label>
                <select 
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-[#111418] border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none dark:text-white"
                >
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.location_name}>{loc.location_name}</option>
                  ))}
                </select>
                <div className="mt-2 text-[10px] text-gray-500 font-medium">
                  ID Idealista: <span className="text-primary">{locations.find(l => l.location_name === selectedLocation)?.idealista_id || 'N/A'}</span><br/>
                  ID Fotocasa: <span className="text-primary">{locations.find(l => l.location_name === selectedLocation)?.fotocasa_id || 'N/A'}</span>
                </div>
              </div>

              <button 
                onClick={runTestScrape}
                disabled={loading}
                className="w-full bg-black dark:bg-primary text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
              >
                {loading ? <span className="material-symbols-outlined animate-spin">sync</span> : <span className="material-symbols-outlined">rocket_launch</span>}
                {loading ? 'Procesando...' : 'Ejecutar Test'}
              </button>
            </div>
          </div>

          <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-2xl p-6">
            <h4 className="flex items-center gap-2 text-orange-800 dark:text-orange-400 font-bold mb-2">
              <span className="material-symbols-outlined text-xl">info</span>
              Modo Validación
            </h4>
            <p className="text-xs text-orange-700/80 dark:text-orange-400/60 leading-relaxed font-medium">
              Este test ejecutará el scraper en modo completo (Residential + Commercial para Idealista, All types para Fotocasa) y reportará la actividad detectada. Podrás ver si los registros son filtrados como Agencias o Particulares.
            </p>
          </div>
        </div>

        {/* Results/Debug Panel */}
        <div className="lg:col-span-2">
          <div className="bg-[#111418] rounded-2xl p-6 h-full border border-gray-800 shadow-xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-300 font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">terminal</span>
                Output del Sistema
              </h3>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
            </div>
            
            <div className="flex-1 bg-black/40 rounded-xl p-4 font-mono text-xs text-green-400 overflow-y-auto whitespace-pre-wrap border border-white/5 custom-scrollbar">
              {debugOutput || 'Esperando ejecución...'}
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">System Status: <span className="text-success pulse">Live</span></p>
              <button 
                onClick={() => setDebugOutput('')}
                className="text-[10px] text-gray-500 hover:text-white font-bold uppercase tracking-tight"
              >
                Clear Console
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScraperAdminPage;
