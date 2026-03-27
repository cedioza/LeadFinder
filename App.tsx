
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LeadsPage from './pages/LeadsPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import PipelinePage from './pages/PipelinePage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import FotocasaPage from './pages/FotocasaPage';
import ContactLeadPage from './pages/ContactLeadPage';
import DemoCardsPage from './pages/DemoCardsPage';
import AutomationPage from './pages/AutomationPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ScraperAdminPage from './pages/ScraperAdminPage';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './contexts/AuthContext';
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

// Inner component that has access to AuthContext for multi-tenant filtering
const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);

  const toggleSelectProperty = (id: string) => {
    setSelectedPropertyIds(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]);
  };

  const clearSelection = () => setSelectedPropertyIds([]);

  // Fetch properties filtered by user's allowed locations
  useEffect(() => {
    if (loading) return;
    
    const url = user?.id 
      ? `/api/properties?userId=${user.id}` 
      : '/api/properties';

    fetch(url)
      .then(res => res.json())
      .then(data => {
        const mappedProperties: Property[] = data.map((item: any) => ({
          id: item.id,
          title: item.title,
          location: item.location,
          province: item.province,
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
  }, [user, loading]);

  const interestProperty = (id: string) => {
    const property = properties.find(p => p.id === id);
    if (!property) return;

    setProperties(prev => prev.filter(p => p.id !== id));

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
          <HeaderWrapper />
          <main className="flex-1 flex flex-col">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              
              <Route path="/" element={<ProtectedRoute><LeadsPage /></ProtectedRoute>} />
              <Route path="/property/:id" element={<ProtectedRoute><PropertyDetailPage /></ProtectedRoute>} />
              <Route path="/pipeline" element={<ProtectedRoute><PipelinePage /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
              <Route path="/fotocasa" element={<ProtectedRoute><FotocasaPage /></ProtectedRoute>} />
              <Route path="/contact/:id" element={<ProtectedRoute><ContactLeadPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/demo-cards" element={<ProtectedRoute><DemoCardsPage /></ProtectedRoute>} />
              <Route path="/automation" element={<ProtectedRoute><AutomationPage /></ProtectedRoute>} />
              <Route path="/admin/scraper" element={<ProtectedRoute><ScraperAdminPage /></ProtectedRoute>} />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </LeadContext.Provider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

// Helper component to hide Header on login/signup pages
const HeaderWrapper = () => {
  const location = useLocation();
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);
  if (isAuthPage) return null;
  return <Header />;
};

export default App;
