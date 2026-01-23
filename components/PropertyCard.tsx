
import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../types';

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const diff = property.aiEstimate - property.price;
  const isUnderpriced = diff > 0;
  const underpricedPercent = ((diff / property.aiEstimate) * 100).toFixed(1);

  return (
    <div className="bg-white dark:bg-[#1a222c] rounded-xl overflow-hidden shadow-sm border border-[#f0f2f4] dark:border-[#2a343e] group hover:shadow-md transition-shadow">
      <Link to={`/property/${property.id}`} className="block relative">
        <div 
          className="w-full aspect-video bg-cover bg-center transition-transform group-hover:scale-105 duration-500" 
          style={{ backgroundImage: `url("${property.imageUrl}")` }}
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {property.badge && (
            <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
              property.badge.toLowerCase().includes('drop') ? 'bg-orange-500 text-white' : 'bg-primary text-white'
            }`}>
              {property.badge}
            </span>
          )}
          {property.source && (
            <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
              {property.source}
            </span>
          )}
        </div>
      </Link>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold truncate pr-2">{property.title}</h3>
          <span className="text-lg font-bold text-primary">${property.price.toLocaleString()}</span>
        </div>
        
        <div className="bg-success/10 border border-success/20 rounded-lg p-3 mb-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-medium text-success uppercase">AI Estimate</span>
            <span className="text-xs font-bold text-success">${property.aiEstimate.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-success h-full transition-all duration-1000" 
              style={{ width: `${Math.min(100, (property.price / property.aiEstimate) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-success mt-1 font-medium italic">
            {isUnderpriced ? `Underpriced by ~${underpricedPercent}%` : 'Fair Market Value'}
          </p>
        </div>
        
        <div className="flex gap-4 text-[#617589] dark:text-[#9ca3af] text-sm mb-4">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-lg">square_foot</span>
            <span>{property.sqft.toLocaleString()} sqft</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-lg">bed</span>
            <span>{property.beds} Beds</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-lg">schedule</span>
            <span>{property.timeAgo}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button className="flex-1 flex items-center justify-center gap-2 bg-success text-white py-2 rounded-lg font-bold text-sm hover:brightness-110 transition-all">
            <span className="material-symbols-outlined text-xl">check_circle</span> Interested
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 bg-danger text-white py-2 rounded-lg font-bold text-sm hover:brightness-110 transition-all">
            <span className="material-symbols-outlined text-xl">cancel</span> Discard
          </button>
        </div>
        
        <Link 
          to={`/property/${property.id}`}
          className="w-full mt-3 text-[#617589] dark:text-[#9ca3af] text-sm font-medium hover:text-primary underline flex items-center justify-center gap-1"
        >
          View Analysis Details <span className="material-symbols-outlined text-sm">open_in_new</span>
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
