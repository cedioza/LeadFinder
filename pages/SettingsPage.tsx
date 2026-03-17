
import React, { useState } from 'react';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Search Filters');
  const [location, setLocation] = useState('Madrid, Centro');
  const [propertyTypes, setPropertyTypes] = useState(['Apartment']);
  const [fsboOnly, setFsboOnly] = useState(true);
  const [keywords, setKeywords] = useState(['subasta', 'alquiler', 'embargo']);
  const [newKeyword, setNewKeyword] = useState('');

  const togglePropertyType = (type: string) => {
    setPropertyTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const addKeyword = () => {
    if (newKeyword && !keywords.includes(newKeyword)) {
      setKeywords([...keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (word: string) => {
    setKeywords(keywords.filter(k => k !== word));
  };

  return (
    <div className="flex flex-1 px-10 py-8 gap-8 max-w-[1440px] mx-auto w-full">
      <aside className="w-64 flex flex-col gap-6 shrink-0">
        <div className="flex flex-col bg-white dark:bg-gray-900 p-4 rounded-xl border border-[#dbe0e6] dark:border-gray-800">
          <div className="mb-4">
            <h1 className="text-base font-bold leading-normal">Configuration</h1>
            <p className="text-[#617589] text-xs font-normal">Madrid Lead Generation</p>
          </div>
          <div className="flex flex-col gap-1">
            {['Search Filters', 'Automation', 'Lead History'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg font-semibold text-left transition-colors ${activeTab === tab ? 'bg-primary/10 text-primary' : 'hover:bg-[#f0f2f4] dark:hover:bg-gray-800 text-gray-500'
                  }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {tab === 'Search Filters' ? 'tune' : tab === 'Automation' ? 'schedule' : 'history'}
                </span>
                <span className="text-sm">{tab}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-primary/5 dark:bg-primary/10 p-4 rounded-xl border border-primary/20">
          <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Usage stats</h3>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-medium">Monthly Crawls</span>
            <span className="text-xs font-bold">142 / 500</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: '28%' }} />
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col gap-6">
        <div className="flex flex-wrap justify-between items-end gap-3 pb-2 border-b border-[#dbe0e6] dark:border-gray-800">
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl font-black leading-tight tracking-tight">Scraper Configuration</h2>
            <p className="text-[#617589] text-base font-normal">Define search parameters and automation schedules for FSBO listings.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-white dark:bg-gray-800 border border-[#dbe0e6] dark:border-gray-700 text-sm font-bold active:scale-95 transition-transform">
              Discard Changes
            </button>
            <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold active:scale-95 transition-transform">
              Save Settings
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 flex flex-col gap-6">
            <section className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe0e6] dark:border-gray-800">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-primary">search_insights</span>
                <h3 className="text-lg font-bold">Search Parameters</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold">Location</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="form-select w-full rounded-lg border-[#dbe0e6] dark:border-gray-700 dark:bg-gray-800 h-12 px-4 text-sm focus:ring-primary"
                  >
                    <option>Madrid, Centro</option>
                    <option>Barcelona, Eixample</option>
                    <option>Valencia, City Center</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold">Property Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['Apartment', 'House', 'Penthouse', 'Studio'].map(type => (
                      <button
                        key={type}
                        onClick={() => togglePropertyType(type)}
                        className={`px-3 py-2 rounded-lg border text-xs font-bold transition-all ${propertyTypes.includes(type) ? 'border-primary bg-primary/10 text-primary' : 'border-[#dbe0e6] dark:border-gray-700 text-gray-500'
                          }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-primary">Particular Sellers Only (FSBO)</span>
                    <p className="text-xs text-[#617589]">Filter out agency listings to find direct private opportunities.</p>
                  </div>
                  <button
                    onClick={() => setFsboOnly(!fsboOnly)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${fsboOnly ? 'bg-primary' : 'bg-gray-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${fsboOnly ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>
            </section>

            <section className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe0e6] dark:border-gray-800">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary">label</span>
                <h3 className="text-lg font-bold">Exclusion Keywords</h3>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <input
                    className="flex-1 rounded-lg border-[#dbe0e6] dark:border-gray-700 dark:bg-gray-800 h-11 px-4 text-sm"
                    placeholder="Type keyword and press Enter..."
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
                  />
                  <button onClick={addKeyword} className="h-11 px-4 bg-[#f0f2f4] dark:bg-gray-800 rounded-lg text-sm font-bold hover:bg-gray-200 transition-colors">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {keywords.map(word => (
                    <span key={word} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-medium">
                      {word} <button onClick={() => removeKeyword(word)} className="material-symbols-outlined text-xs hover:text-danger">close</button>
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-6">
            <section className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe0e6] dark:border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">Scheduled Tasks</h3>
                <button className="text-primary text-sm font-bold">+ New</button>
              </div>
              <div className="flex flex-col gap-4">
                <div className="p-4 rounded-lg border border-[#dbe0e6] dark:border-gray-800 flex flex-col gap-3 group">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold">Madrid Daily Scan</h4>
                      <p className="text-xs text-[#617589]">Every 12 hours</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-500 uppercase">Disabled</span>
                  </div>
                  <button disabled className="w-full mt-2 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-bold border-2 border-dashed border-gray-200 cursor-not-allowed">Cron Disabled — Use Manual Buttons</button>
                </div>

                {/* Wallapop Image Enrichment */}
                <div className="p-4 rounded-lg border-2 border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-900/20 flex flex-col gap-3 group">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-teal-600">photo_library</span>
                      <div>
                        <h4 className="text-sm font-bold text-teal-800 dark:text-teal-300">Enrich Wallapop Images</h4>
                        <p className="text-xs text-[#617589]">Visit each Wallapop listing URL and extract full carousel images</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-700 uppercase">Manual</span>
                  </div>
                  <p className="text-xs text-[#617589]">Uses headless browser (Puppeteer) to open each property page and capture all gallery images. Progress is logged in the server console.</p>
                  <button
                    id="enrich-wallapop-btn"
                    onClick={async () => {
                      const btn = document.getElementById('enrich-wallapop-btn');
                      if (btn) {
                        btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-lg align-middle mr-1">sync</span> Enriching Images...';
                        (btn as HTMLButtonElement).disabled = true;
                      }
                      try {
                        const res = await fetch('/api/enrich/wallapop', { method: 'POST' });
                        const data = await res.json();
                        if (btn) btn.innerHTML = `<span class="material-symbols-outlined text-lg align-middle mr-1">check_circle</span> Done! ${data.enriched || 0} enriched`;
                      } catch (e) {
                        console.error(e);
                        if (btn) btn.innerHTML = '<span class="material-symbols-outlined text-lg align-middle mr-1">error</span> Failed';
                      } finally {
                        if (btn) (btn as HTMLButtonElement).disabled = false;
                      }
                    }}
                    className="w-full mt-2 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-bold transition-colors shadow-md"
                  >
                    <span className="material-symbols-outlined text-lg align-middle mr-1">rocket_launch</span> Run Image Enrichment
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
