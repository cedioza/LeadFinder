
import React from 'react';
import { MOCK_PROPERTIES } from '../constants';
import PropertyCard from '../components/PropertyCard';

const LeadsPage: React.FC = () => {
  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 px-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#111418] dark:text-white">The Radar: Private Seller Listings</h2>
          <p className="text-[#617589] dark:text-[#9ca3af] mt-1">Found 128 new leads in your tracked zones.</p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <button className="p-2 rounded-lg bg-white dark:bg-[#202936] border border-[#f0f2f4] dark:border-[#2a343e] hover:bg-gray-50 dark:hover:bg-gray-800">
            <span className="material-symbols-outlined">grid_view</span>
          </button>
          <button className="p-2 rounded-lg bg-white dark:bg-[#202936] border border-[#f0f2f4] dark:border-[#2a343e] hover:bg-gray-50 dark:hover:bg-gray-800">
            <span className="material-symbols-outlined">view_list</span>
          </button>
        </div>
      </div>

      <div className="flex gap-3 px-2 py-4 flex-wrap border-b border-[#f0f2f4] dark:border-[#2a343e] mb-6">
        {['Source: All FSBO', 'Price: $200k - $750k', 'Surface: 800+ sqft', 'Rooms: 2+ Beds'].map((filter) => (
          <button key={filter} className="flex h-9 items-center gap-x-2 rounded-lg bg-white dark:bg-[#202936] border border-[#f0f2f4] dark:border-[#2a343e] px-4 hover:border-primary transition-colors">
            <span className="text-sm font-medium">{filter}</span>
            <span className="material-symbols-outlined text-lg">expand_more</span>
          </button>
        ))}
        <button className="flex h-9 items-center gap-x-2 rounded-lg bg-primary/10 text-primary px-4 border border-primary/20 hover:bg-primary/20 transition-colors ml-auto">
          <span className="material-symbols-outlined text-lg">filter_alt</span>
          <span className="text-sm font-bold">More Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2">
        {MOCK_PROPERTIES.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center gap-4">
        <button className="bg-white dark:bg-[#1a222c] text-[#111418] dark:text-white border border-[#f0f2f4] dark:border-[#2a343e] px-8 py-3 rounded-lg font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Load More Results
        </button>
        <p className="text-sm text-[#617589] dark:text-[#9ca3af]">Viewing {MOCK_PROPERTIES.length} of 128 listings</p>
      </div>
    </div>
  );
};

export default LeadsPage;
