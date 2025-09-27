import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SingleSample from './pages/SingleSample';
import BatchProcessing from './pages/BatchProcessing';
import Historical from './pages/Historical';
import Reports from './pages/Reports';
import DataManagement from './pages/DataManagement';
import './App.css';

export default function App() {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(true);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <BrowserRouter>
      <div className={`app-shell ${isMobile ? 'mobile-view' : ''}`}>
        <div className="app-header">
          <Navbar />
        </div>
        
        <div className="app-layout">
          {/* Sidebar with conditional props */}
          <Sidebar 
            collapsed={sidebarCollapsed}
            onToggle={isMobile ? toggleSidebar : undefined}
            isMobile={isMobile}
          />
          
          <main 
            className={`app-main container-fluid ${
              sidebarCollapsed ? 'sidebar-collapsed' : ''
            } ${isMobile ? 'mobile-main' : ''}`}
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/single" element={<SingleSample />} />
              <Route path="/batch" element={<BatchProcessing />} />
              <Route path="/historical" element={<Historical />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/data" element={<DataManagement />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}