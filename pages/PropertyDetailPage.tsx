
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLeads } from '../App';

const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { properties, leads } = useLeads();

  // Check both properties (radar) and leads (pipeline) for the item
  const property = properties.find(p => p.id === id) || leads.find(l => l.property.id === id)?.property;

  if (!property) {
    return <div className="p-8 text-center text-gray-500">Property not found.</div>;
  }

  return (
    <div className="max-w-[1280px] mx-auto py-6 px-4 md:px-10 lg:px-20">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 mb-6 text-sm">
        <Link to="/" className="text-gray-500 hover:text-primary">Leads</Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-500 hover:text-primary">Private Seller Listings</span>
        <span className="text-gray-400">/</span>
        <span className="font-semibold text-primary">{property.title}</span>
      </div>

      {/* Page Heading */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex flex-col">
          <h1 className="text-3xl md:text-4xl font-black text-[#111418] dark:text-white tracking-tight">{property.title}{property.location ? `, ${property.location}` : ''}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-2xl font-bold text-primary">${property.price.toLocaleString()}</span>
            <span className="text-gray-500 dark:text-gray-400 font-medium">• {property.beds} Bed • {property.baths} Bath • {property.sqft.toLocaleString()} sqft</span>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#f0f2f4] dark:bg-gray-800 px-6 py-2.5 rounded-lg font-bold text-sm">
            <span className="material-symbols-outlined">bookmark</span> Save Listing
          </button>
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#f0f2f4] dark:bg-gray-800 px-6 py-2.5 rounded-lg font-bold text-sm">
            <span className="material-symbols-outlined">share</span> Share
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-8">
          <section className="grid grid-cols-4 grid-rows-2 gap-3 aspect-[16/10]">
            {/* Primary Large Image */}
            <div
              className="col-span-3 row-span-2 rounded-xl bg-cover bg-center overflow-hidden relative group cursor-pointer"
              style={{ backgroundImage: `url("${(property.images && property.images.length > 0) ? property.images[0] : property.imageUrl}")` }}
            />

            {/* Secondary Images (if exist) */}
            {(property.images && property.images.length > 1) ? (
              <>
                <div
                  className="rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url("${property.images[1]}")` }}
                />
                <div
                  className="rounded-xl bg-cover bg-center relative"
                  style={{ backgroundImage: `url("${property.images.length > 2 ? property.images[2] : property.imageUrl}")` }}
                >
                  {property.images.length > 3 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-xl cursor-pointer hover:bg-black/50 transition-colors">
                      <span className="text-white font-bold text-lg">+{property.images.length - 3} Photos</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div
                  className="rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url("${property.imageUrl}")` }}
                />
                <div
                  className="rounded-xl bg-cover bg-center relative"
                  style={{ backgroundImage: `url("${property.imageUrl}")` }}
                />
              </>
            )}
          </section>

          {/* AI Analysis */}
          <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 p-6 rounded-xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">psychology</span>
              <h3 className="text-lg font-bold text-primary">AI Lead Analysis</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex gap-3">
                <div className="mt-1 size-5 bg-primary/20 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-[14px]">priority_high</span>
                </div>
                <div>
                  <p className="font-bold text-sm">High Urgency: {property.analysis?.urgency || 'Market Discovery'}</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{property.analysis?.reason || 'Predictive analysis suggests high closing potential based on neighborhood trends.'}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="mt-1 size-5 bg-amber-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-amber-600 text-[14px]">build</span>
                </div>
                <div>
                  <p className="font-bold text-sm">Renovation Insight</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{property.analysis?.renovation || 'Dated features provide significant value-add opportunity for flips.'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* History */}
          <section className="bg-white dark:bg-[#111418] rounded-xl border border-[#f0f2f4] dark:border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-6">Listing History & Price Changes</h3>
            <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#f0f2f4] dark:before:bg-gray-800">
              {(property.history || []).map((item, idx) => (
                <div key={idx} className="relative pl-8">
                  <div className={`absolute left-0 top-1.5 size-6 rounded-full border-4 border-white dark:border-[#111418] ${item.type === 'active' ? 'bg-primary' : item.type === 'price-drop' ? 'bg-gray-300' : 'bg-gray-200'
                    }`} />
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                      <p className={`font-bold ${item.type === 'active' ? '' : 'text-gray-600 dark:text-gray-400'}`}>{item.label}</p>
                      <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                    <div className="mt-1 md:mt-0 text-right">
                      {item.value && <p className={`font-bold ${item.type === 'active' ? 'text-primary' : 'text-gray-600'}`}>{item.value}</p>}
                      <p className="text-xs text-gray-400">{item.date}</p>
                    </div>
                  </div>
                </div>
              ))}
              {!property.history && (
                <p className="text-gray-500 italic">No detailed history available for this recently discovered listing.</p>
              )}
            </div>
          </section>

          {/* Details */}
          <section className="bg-white dark:bg-[#111418] rounded-xl border border-[#f0f2f4] dark:border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-6">Property Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              {(property.source === 'Fotocasa' ? [
                { label: 'Type', value: property.propertyType === '2' ? 'Apartment' : property.propertyType === '1' ? 'House' : property.propertyType || 'N/A' },
                { label: 'Floor', value: property.floor ? `Floor ${property.floor}` : 'N/A' },
                { label: 'Zip Code', value: property.zipCode || 'N/A' },
                { label: 'Condition', value: property.conservationStatus === '3' ? 'Good' : property.conservationStatus === '2' ? 'Needs Work' : property.conservationStatus === '1' ? 'New' : property.conservationStatus || 'N/A' }
              ] : [
                { label: 'Type', value: 'Single Family' },
                { label: 'Built In', value: 'N/A' },
                { label: 'Lot Size', value: 'N/A' },
                { label: 'Parking', value: 'N/A' }
              ]).map((detail, idx) => (
                <div key={idx} className="flex flex-col gap-1">
                  <p className="text-gray-500 text-xs uppercase font-bold">{detail.label}</p>
                  <p className="font-semibold">{detail.value}</p>
                </div>
              ))}
            </div>
            {property.street && (
              <div className="mb-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="material-symbols-outlined text-primary text-base">location_on</span>
                <span>{property.street}{property.zipCode ? `, ${property.zipCode}` : ''}{property.location ? ` — ${property.location}` : ''}</span>
              </div>
            )}
            <p className="text-[#111418] dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {property.description || 'No description available for this property.'}
            </p>
            {property.url && (
              <a href={property.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-4 text-primary text-sm font-bold hover:underline">
                <span className="material-symbols-outlined text-base">open_in_new</span> View Original Listing
              </a>
            )}
          </section>
        </div>

        {/* Right Column Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="bg-white dark:bg-[#111418] rounded-xl border border-[#f0f2f4] dark:border-gray-800 p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-4xl">person</span>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">{property.source === 'Fotocasa' ? 'Fotocasa Listing' : 'Private Seller'}</p>
                <h4 className="text-xl font-bold">{property.source === 'Fotocasa' ? 'Fotocasa Agent' : 'Private Seller'}</h4>
                <div className="flex items-center gap-1 text-green-600 text-xs font-bold mt-1">
                  <span className="size-2 bg-green-600 rounded-full animate-pulse" /> {property.source === 'Fotocasa' ? 'Active Listing' : 'Verified Lead'}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-background-light dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">{property.source === 'Fotocasa' ? 'Contact Phone' : 'Seller Phone'}</p>
                <p className="font-mono font-bold">{property.phone || 'Not available'}</p>
              </div>
              <button className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 rounded-xl transition-all shadow-md">
                Open WhatsApp
              </button>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <button className="flex flex-col items-center justify-center p-3 border border-[#f0f2f4] dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <span className="material-symbols-outlined mb-1">calendar_month</span>
                  <span className="text-xs font-bold">Follow-up</span>
                </button>
                <button className="flex flex-col items-center justify-center p-3 border border-[#f0f2f4] dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-red-500">
                  <span className="material-symbols-outlined mb-1">cancel</span>
                  <span className="text-xs font-bold">Mark Dead</span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111418] rounded-xl border border-[#f0f2f4] dark:border-gray-800 p-6">
            <h5 className="font-bold text-sm uppercase tracking-wider text-gray-500 mb-4">Market Insight</h5>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-sm">Market Saturation</span>
                <span className="text-sm font-bold text-primary">Low (Good)</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-primary h-2 rounded-full w-1/4" />
              </div>
              <p className="text-xs text-gray-500">
                {property.analysis?.marketInsight || 'High probability of multiple offers if priced correctly.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PropertyDetailPage;
