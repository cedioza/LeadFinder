
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LeadsPage from './pages/LeadsPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import PipelinePage from './pages/PipelinePage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import FotocasaPage from './pages/FotocasaPage';
import ContactLeadPage from './pages/ContactLeadPage';
import DemoCardsPage from './pages/DemoCardsPage';
import AutomationPage from './pages/AutomationPage';
import Header from './components/Header';
import Footer from './components/Footer';
import { Property, Lead, LeadStatus } from './types';
import { MOCK_PROPERTIES, MOCK_LEADS } from './constants';

interface LeadContextType {
  properties: Property[];
  leads: Lead[];
  selectedPropertyIds: string[];
  interestProperty: (id: string) => void;
  discardProperty: (id: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  addNewLead: (propertyId: string) => void;
  toggleSelectProperty: (id: string) => void;
  clearSelection: () => void;
}

export const LeadContext = createContext<LeadContextType | undefined>(undefined);

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) throw new Error('useLeads must be used within a LeadProvider');
  return context;
};

const App: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);

  const toggleSelectProperty = (id: string) => {
    setSelectedPropertyIds(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]);
  };

  const clearSelection = () => setSelectedPropertyIds([]);

  useEffect(() => {
    fetch('/api/properties')
      .then(res => res.json())
      .then(data => {
        const mappedProperties: Property[] = data.map((item: any) => ({
          id: item.id,
          title: item.title,
          location: item.location,
          price: item.price !== null ? item.price : 0,
          aiEstimate: item.price !== null ? Math.round(item.price * 1.05) : 0,
          sqft: item.sqft !== null ? item.sqft : 0,
          beds: item.beds !== null ? item.beds : 0,
          baths: item.baths !== null ? item.baths : 0,
          timeAgo: item.publication_date ? `Listed: ${item.publication_date}` : `Recorded: ${new Date(item.date_scraped).toLocaleDateString()}`,
          imageUrl: item.image_url || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80',
          images: item.images ? JSON.parse(item.images) : [],
          source: item.source || 'Wallapop',
          description: item.description || '',
          url: item.url || '',
          phone: item.phone || null,
          street: item.street || null,
          zipCode: item.zipCode || null,
          floor: item.floor || null,
          antiquity: item.antiquity || null,
          conservationStatus: item.conservationStatus || null,
          propertyType: item.propertyType || null,
          user_type: item.user_type || null,
        }));
        setProperties(mappedProperties);
      })
      .catch(err => console.error("Failed to load properties:", err));
  }, []);

  const interestProperty = (id: string) => {
    const property = properties.find(p => p.id === id);
    if (!property) return;

    // Remove from leads visible on radar (optional, or just mark)
    setProperties(prev => prev.filter(p => p.id !== id));

    // Add to leads
    const newLead: Lead = {
      id: `l${Date.now()}`,
      property,
      status: LeadStatus.NEW
    };
    setLeads(prev => [...prev, newLead]);
  };

  const discardProperty = (id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
  };

  const addNewLead = (propertyId: string) => {
    const prop = properties.find(p => p.id === propertyId);
    if (prop) {
      interestProperty(propertyId);
    }
  };

  return (
    <LeadContext.Provider value={{ properties, leads, selectedPropertyIds, interestProperty, discardProperty, updateLeadStatus, addNewLead, toggleSelectProperty, clearSelection }}>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark transition-colors">
          <Header />
          <main className="flex-1 flex flex-col">
            <Routes>
              <Route path="/" element={<LeadsPage />} />
              <Route path="/property/:id" element={<PropertyDetailPage />} />
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/fotocasa" element={<FotocasaPage />} />
              <Route path="/contact/:id" element={<ContactLeadPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/demo-cards" element={<DemoCardsPage />} />
              <Route path="/automation" element={<AutomationPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </LeadContext.Provider>
  );
};

export default App;
