
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LeadsPage from './pages/LeadsPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import PipelinePage from './pages/PipelinePage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import Header from './components/Header';
import Footer from './components/Footer';
import { Property, Lead, LeadStatus } from './types';
import { MOCK_PROPERTIES, MOCK_LEADS } from './constants';

interface LeadContextType {
  properties: Property[];
  leads: Lead[];
  interestProperty: (id: string) => void;
  discardProperty: (id: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  addNewLead: (propertyId: string) => void;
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
    <LeadContext.Provider value={{ properties, leads, interestProperty, discardProperty, updateLeadStatus, addNewLead }}>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<LeadsPage />} />
              <Route path="/property/:id" element={<PropertyDetailPage />} />
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </LeadContext.Provider>
  );
};

export default App;
