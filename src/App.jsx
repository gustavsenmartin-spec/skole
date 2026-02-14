import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { DashboardProvider } from './context/DashboardContext';
import Layout from './components/Layout';
import CRMLayout from './components/CRMLayout'; // New Layout
import './index.css';
import { Trophy, Clock, Map, Building2, UserPlus, School, LayoutDashboard } from 'lucide-react';

import TopDonationsTab from './components/TopDonationsTab';
import LatestDonationsTab from './components/LatestDonationsTab';
import CountyTab from './components/CountyTab';
import MunicipalityTab from './components/MunicipalityTab';
import BosseMockup from './components/BosseMockup';

import SchoolDashboard from './pages/SchoolDashboard';
import SchoolDetail from './pages/SchoolDetail';
import SchoolEdit from './pages/SchoolEdit';
import ContactDetail from './pages/ContactDetail'; // New Contact Detail Page
import ContactsPage from './pages/ContactsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

// Wrapper for the original dashboard content to keep it clean
const OriginalDashboard = () => {
  const [activeTab, setActiveTab] = useState('top');

  const tabs = [
    { id: 'top', label: 'Topp beløp', icon: <Trophy size={18} /> },
    { id: 'latest', label: 'Siste bidrag', icon: <Clock size={18} /> },
    { id: 'county', label: 'Fylke', icon: <Map size={18} /> },
    { id: 'municipality', label: 'Kommune', icon: <Building2 size={18} /> },
    { id: 'bosse', label: 'Bøssebærer', icon: <UserPlus size={18} /> },
  ];

  return (
    <Layout>
      {/* Global Navigation (Switcher between Apps) - Kept inside Layout for this view */}
      <div className="flex justify-center gap-4 mb-6 border-b border-slate-200 pb-4">
        <Link to="/" className="flex items-center gap-2 text-navy-900 font-bold bg-slate-100 px-3 py-1.5 rounded-lg text-sm">
          <LayoutDashboard size={16} /> Giverstafett
        </Link>
        <Link to="/crm/skoler" className="flex items-center gap-2 text-slate-500 hover:text-navy-900 font-medium px-3 py-1.5 rounded-lg text-sm transition-colors">
          <School size={16} /> Skole CRM
        </Link>
      </div>

      {/* Modern Tab Navigation */}
      <div className="flex justify-center mb-10">
        <div className="bg-white p-1 rounded-full inline-flex shadow-sm border border-slate-200">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200
                ${activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === 'top' && <TopDonationsTab />}
        {activeTab === 'latest' && <LatestDonationsTab />}
        {activeTab === 'county' && <CountyTab />}
        {activeTab === 'municipality' && <MunicipalityTab />}
        {activeTab === 'bosse' && <BosseMockup />}
      </div>
    </Layout>
  );
};

// Main App Layout with Router
function App() {
  return (
    <DashboardProvider>
      <Router>
        <Routes>
          {/* Public / Donation Dashboard Routes */}
          <Route path="/" element={<OriginalDashboard />} />

          {/* School CRM Routes - Wrapped in CRMLayout */}
          <Route path="/crm" element={<CRMLayout />}>
            <Route path="skoler" element={<SchoolDashboard />} />
            <Route path="skoler/ny" element={<SchoolEdit />} />
            <Route path="skoler/:id" element={<SchoolDetail />} />
            <Route path="skoler/:id/rediger" element={<SchoolEdit />} />
            <Route path="skoler/:id/kontakt/:contactId" element={<ContactDetail />} />
            <Route path="kontakter" element={<ContactsPage />} />
            <Route path="rapporter" element={<ReportsPage />} />
            <Route path="innstillinger" element={<SettingsPage />} />
            {/* Fallback for other menu items */}
            <Route path="*" element={<SchoolDashboard />} />
          </Route>
        </Routes>
      </Router>
    </DashboardProvider>
  );
}

export default App;
