
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLeads } from '../App';
import Header from '../components/Header';

const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { properties, leads } = useLeads();

  const property = properties.find(p => p.id === id) || leads.find(l => l.property.id === id)?.property;

  if (!property) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <span className="material-symbols-outlined text-6xl text-[#617589] mb-4">search_off</span>
        <h2 className="text-2xl font-bold dark:text-white">Property Not Found</h2>
        <Link to="/" className="mt-6 text-primary hover:underline font-bold">Return to Dashboard</Link>
      </div>
    );
  }

  const isAgency = property.user_type === 'Agency';
  const tagText = isAgency ? 'Agency' : (property.user_type === 'Private' ? 'Private Seller' : property.source);

  return (
    <main className="max-w-[1440px] w-full mx-auto py-8 px-6 md:px-10 lg:px-12 animate-in fade-in duration-500">
      {/* Breadcrumbs */}
        <div className="flex items-center gap-2 mb-6 text-sm font-semibold">
          <Link to="/" className="text-[#617589] dark:text-[#a9bad3] hover:text-primary dark:hover:text-primary-dark transition-colors">Leads Radar</Link>
          <span className="text-[#dbe0e6] dark:text-[#38485d]">/</span>
          <span className="text-primary dark:text-primary-dark">{property.title}</span>
        </div>

        {/* Page Heading Area */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-2">
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${isAgency ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400' : 'bg-success/10 text-success'}`}>
                {tagText}
              </span>
              {property.badge && (
                <span className="bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {property.badge}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-[#111418] dark:text-white tracking-tight leading-tight">
              {property.title}
            </h1>
            <p className="flex items-center gap-2 text-[#617589] dark:text-[#a9bad3] mt-2 text-lg font-medium">
              <span className="material-symbols-outlined text-xl">location_on</span>
              {property.location || 'Location upon request'}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1">
            <span className="text-4xl md:text-5xl font-black text-primary dark:text-primary-dark tracking-tighter">
              ${property.price.toLocaleString()}
            </span>
            <div className="flex items-center flex-wrap gap-4 text-[#111418] dark:text-white font-bold text-lg mt-1">
              <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[#617589] dark:text-[#a9bad3]">bed</span> {property.beds}</span>
              <span className="text-[#dbe0e6] dark:text-[#38485d] hidden md:inline">|</span>
              <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[#617589] dark:text-[#a9bad3]">shower</span> {property.baths}</span>
              <span className="text-[#dbe0e6] dark:text-[#38485d] hidden md:inline">|</span>
              <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[#617589] dark:text-[#a9bad3]">square_foot</span> {property.sqft.toLocaleString()} sqft</span>
              <span className="text-[#dbe0e6] dark:text-[#38485d] hidden md:inline">|</span>
              <span className="flex items-center gap-1 text-[#617589] dark:text-[#a9bad3] bg-primary/5 dark:bg-primary/10 px-2 py-[2px] rounded-md"><span className="material-symbols-outlined text-[18px]">calendar_today</span> {property.timeAgo}</span>
            </div>
          </div>
        </div>

        {/* 60/40 Split Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: 60% Visuals & Core Data */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
            
            {/* Asymmetric Hero Gallery */}
            <section className="grid grid-cols-4 grid-rows-2 gap-3 md:gap-4 aspect-[16/10] md:aspect-[21/9] lg:aspect-[16/10]">
              <div
                className="col-span-3 row-span-2 rounded-2xl bg-cover bg-center overflow-hidden relative group cursor-pointer shadow-sm"
                style={{ backgroundImage: `url("${(property.images && property.images.length > 0) ? property.images[0] : property.imageUrl}")` }}
              />
              {(property.images && property.images.length > 1) ? (
                <>
                  <div className="rounded-2xl bg-cover bg-center shadow-sm" style={{ backgroundImage: `url("${property.images[1]}")` }} />
                  <div className="rounded-2xl bg-cover bg-center relative shadow-sm" style={{ backgroundImage: `url("${property.images.length > 2 ? property.images[2] : property.imageUrl}")` }}>
                    {property.images.length > 3 && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center rounded-2xl cursor-pointer hover:bg-black/60 transition-colors">
                        <span className="text-white font-bold text-lg">+{property.images.length - 3}</span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl bg-[#f0f2f4] dark:bg-surface-dark flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-[#dbe0e6] dark:text-[#38485d]">image</span>
                  </div>
                  <div className="rounded-2xl bg-[#f0f2f4] dark:bg-surface-dark flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-[#dbe0e6] dark:text-[#38485d]">image</span>
                  </div>
                </>
              )}
            </section>

            {/* AI Insight Box (Glassmorphism inspired) */}
            <section className="bg-primary/5 dark:bg-primary-dark/10 border border-primary/20 dark:border-primary-dark/20 p-6 md:p-8 rounded-2xl backdrop-blur-md">
              <div className="flex items-center gap-3 mb-6">
                <div className="size-10 bg-primary/20 dark:bg-primary-dark/20 rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary dark:text-primary-dark">auto_awesome</span>
                </div>
                <h3 className="text-xl font-black text-primary dark:text-primary-dark">Radar AI Analysis</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="mt-1 size-8 bg-white dark:bg-[#0b1326] rounded-full flex items-center justify-center shrink-0 shadow-sm">
                    <span className="material-symbols-outlined text-success text-[18px]">trending_up</span>
                  </div>
                  <div>
                    <p className="font-bold text-[#111418] dark:text-white mb-1">Valuation</p>
                    <p className="text-[#617589] dark:text-[#a9bad3] text-sm leading-relaxed">
                      Estimated value <strong>${property.aiEstimate.toLocaleString()}</strong>. {property.price < property.aiEstimate ? 'This property is priced below market average, presenting a strong investment opportunity.' : 'Priced competitively within the local neighborhood brackets.'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 size-8 bg-white dark:bg-[#0b1326] rounded-full flex items-center justify-center shrink-0 shadow-sm">
                    <span className="material-symbols-outlined text-amber-500 text-[18px]">handyman</span>
                  </div>
                  <div>
                    <p className="font-bold text-[#111418] dark:text-white mb-1">Condition & Play</p>
                    <p className="text-[#617589] dark:text-[#a9bad3] text-sm leading-relaxed">
                      {property.analysis?.renovation || 'Appears to be in standard condition. Minor cosmetic updates could push the ARV (After Repair Value) higher.'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Description Details */}
            <section className="bg-white dark:bg-surface-dark rounded-2xl border border-[#f0f2f4] dark:border-transparent p-6 md:p-8 shadow-sm">
              <h3 className="text-2xl font-black text-[#111418] dark:text-white mb-6">About the Property</h3>
              <p className="text-[#617589] dark:text-[#a9bad3] leading-relaxed whitespace-pre-line text-lg">
                {property.description || 'No detailed description provided by the seller.'}
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 pt-8 border-t border-[#f0f2f4] dark:border-[#38485d]">
                {[
                  { label: 'Property Type', value: property.propertyType === '2' ? 'Apartment' : property.propertyType === '1' ? 'House' : 'Residential' },
                  { label: 'Floor Level', value: property.floor ? `Floor ${property.floor}` : 'Ground/NA' },
                  { label: 'Condition', value: property.conservationStatus === '3' ? 'Excellent' : 'Needs Update' },
                  { label: 'Listing Source', value: tagText }
                ].map((detail, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <p className="text-[#617589] dark:text-[#a9bad3] text-xs uppercase font-bold tracking-wider">{detail.label}</p>
                    <p className="font-bold text-[#111418] dark:text-white text-lg">{detail.value}</p>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* RIGHT COLUMN: 40% Action & CRM Sidebar */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28 flex flex-col gap-6">
            
            {/* Seller Contact Card */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl border border-[#f0f2f4] dark:border-transparent p-6 shadow-xl dark:shadow-none">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#f0f2f4] dark:border-[#38485d]">
                <div className="size-16 rounded-full bg-primary/10 dark:bg-primary-dark/20 flex items-center justify-center text-primary dark:text-primary-dark shrink-0">
                  <span className="material-symbols-outlined text-3xl">{isAgency ? 'domain' : 'person'}</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#111418] dark:text-white">{tagText}</h4>
                  <div className="flex items-center gap-1 text-success text-xs font-bold mt-1 uppercase tracking-wider">
                    <span className="size-2 bg-success rounded-full animate-pulse" /> Seller Verified
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-[#f0f2f4] dark:bg-[#0b1326] p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#617589] dark:text-[#a9bad3] font-bold uppercase tracking-wider mb-1">Direct Phone</p>
                    <p className="font-mono font-bold text-lg text-[#111418] dark:text-white">{property.phone || '+34 *********'}</p>
                  </div>
                  <button className="size-10 bg-white dark:bg-surface-high rounded-lg flex items-center justify-center text-primary dark:text-primary-dark shadow-sm hover:shadow-md transition-all">
                    <span className="material-symbols-outlined">content_copy</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button className="flex items-center justify-center gap-2 bg-[#25D366] text-white font-bold py-3.5 rounded-xl hover:bg-[#128C7E] transition-colors shadow-md col-span-2">
                    <span className="material-symbols-outlined">chat</span> Open in WhatsApp
                  </button>
                  <button className="flex items-center justify-center gap-2 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white font-bold py-3.5 rounded-xl hover:brightness-110 transition-colors shadow-md">
                    <span className="material-symbols-outlined">bookmark</span> Save Lead
                  </button>
                  {property.url ? (
                    <a href={property.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-[#f0f2f4] dark:bg-[#0b1326] text-[#111418] dark:text-white font-bold py-3.5 rounded-xl hover:bg-gray-200 dark:hover:bg-surface-high transition-colors border border-transparent hover:border-[#38485d]">
                      <span className="material-symbols-outlined text-[20px]">open_in_new</span> Original
                    </a>
                  ) : (
                    <button className="flex items-center justify-center gap-2 bg-[#f0f2f4] dark:bg-[#0b1326] text-[#111418] dark:text-white font-bold py-3.5 rounded-xl hover:bg-gray-200 dark:hover:bg-surface-high transition-colors">
                      <span className="material-symbols-outlined">share</span> Share
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* History Card */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl border border-[#f0f2f4] dark:border-transparent p-6 shadow-sm">
              <h5 className="font-black text-[#111418] dark:text-white text-lg mb-6">Listing Timeline</h5>
              <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#f0f2f4] dark:before:bg-[#38485d]">
                {(property.history || [{ type: 'active', label: 'Discovered by Radar', description: 'Initial sync via Web Scraper', date: 'Just now', value: '$' + property.price.toLocaleString() }]).map((item, idx) => (
                  <div key={idx} className="relative pl-8">
                    <div className={`absolute left-0 top-1 size-6 rounded-full border-4 border-white dark:border-surface-dark ${item.type === 'active' ? 'bg-primary dark:bg-primary-dark' : item.type === 'price-drop' ? 'bg-orange-500' : 'bg-[#617589]'
                      }`} />
                    <div className="flex flex-col">
                      <div className="flex justify-between items-start">
                        <p className={`font-bold ${item.type === 'active' ? 'text-[#111418] dark:text-white' : 'text-[#617589] dark:text-[#a9bad3]'}`}>{item.label}</p>
                        {item.value && <p className={`font-bold ${item.type === 'active' ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}>{item.value}</p>}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-sm text-[#617589] dark:text-[#a9bad3]">{item.description}</p>
                        <p className="text-xs font-bold text-[#617589] dark:text-[#38485d]">{item.date}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </aside>
        </div>
      </main>
  );
};

export default PropertyDetailPage;
