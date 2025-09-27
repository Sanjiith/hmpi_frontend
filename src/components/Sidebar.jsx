import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/single', label: 'Single Sample', icon: 'bi-droplet' },
  { to: '/batch', label: 'Batch Processing', icon: 'bi-upload' },
  { to: '/historical', label: 'Historical', icon: 'bi-graph-up' },
  { to: '/reports', label: 'Reports', icon: 'bi-file-earmark-pdf' },
  { to: '/data', label: 'Data', icon: 'bi-database' }
];

export default function Sidebar({ collapsed, onToggle, isMobile }) {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return window.innerWidth < 992;
    } catch {
      return false;
    }
  });

  // Use prop if provided, otherwise use internal state
  const sidebarCollapsed = collapsed !== undefined ? collapsed : isCollapsed;

  useEffect(() => {
    function onResize() {
      try {
        const shouldCollapse = window.innerWidth < 992;
        if (collapsed === undefined) {
          setIsCollapsed(shouldCollapse);
        }
        // Auto-hide completely on very small mobile screens
        if (isMobile && window.innerWidth < 576) {
          document.body.classList.add('sidebar-hidden');
        } else {
          document.body.classList.remove('sidebar-hidden');
        }
      } catch {}
    }

    window.addEventListener('resize', onResize);
    onResize(); // Initial call
    
    return () => {
      window.removeEventListener('resize', onResize);
      document.body.classList.remove('sidebar-hidden');
    };
  }, [collapsed, isMobile]);

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  // Enhanced responsive styling
  const asideClass = `app-sidebar p-2 p-md-3 ${sidebarCollapsed ? 'collapsed' : ''} ${isMobile ? 'mobile-sidebar' : ''}`;
  
  const sidebarStyles = {
    width: sidebarCollapsed ? (isMobile ? '0' : '64px') : (isMobile ? '280px' : '250px'),
    minHeight: 'calc(100vh - 60px)',
    transition: 'all 0.3s ease',
    overflow: 'hidden'
  };

  return (
    <aside className={asideClass} style={sidebarStyles}>
      {/* Toggle button for mobile */}
      {isMobile && (
        <div className="d-flex justify-content-end mb-2">
          <button 
            onClick={handleToggle}
            className="btn btn-sm btn-outline-secondary"
            aria-label="Toggle sidebar"
          >
            <i className={`bi ${sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
          </button>
        </div>
      )}

      {/* Navigation Header */}
      <div 
        className="mb-3 ps-2 text-uppercase small text-muted" 
        style={{ 
          whiteSpace: 'nowrap', 
          overflow: 'hidden', 
          textOverflow: 'ellipsis',
          display: sidebarCollapsed && isMobile ? 'none' : 'block'
        }}
      >
        Navigation
      </div>

      {/* Navigation Links */}
      {links.map((link) => (
        <Link
          to={link.to}
          key={link.to}
          className={`sidebar-link d-flex align-items-center mb-1 p-2 rounded ${
            location.pathname === link.to ? 'active' : ''
          } ${sidebarCollapsed ? 'justify-content-center' : ''}`}
          title={link.label}
          style={{ 
            gap: '10px', 
            textDecoration: 'none',
            transition: 'all 0.2s ease'
          }}
        >
          <i className={`bi ${link.icon}`} style={{ minWidth: '20px', textAlign: 'center' }} />
          {!sidebarCollapsed && (
            <span className="sidebar-label">{link.label}</span>
          )}
        </Link>
      ))}

      <hr className="text-secondary my-3" style={{ display: sidebarCollapsed && isMobile ? 'none' : 'block' }} />

      {/* Quick Actions */}
      <div 
        className="ps-2 text-uppercase small text-muted mb-2"
        style={{ display: sidebarCollapsed && isMobile ? 'none' : 'block' }}
      >
        Quick Actions
      </div>
      
      <Link 
        to="/single" 
        className={`sidebar-link d-flex align-items-center p-2 rounded ${
          sidebarCollapsed ? 'justify-content-center' : ''
        }`}
        style={{ gap: '10px', textDecoration: 'none' }}
      >
        <i className="bi bi-plus-circle" style={{ minWidth: '20px', textAlign: 'center' }} />
        {!sidebarCollapsed && <span>New Analysis</span>}
      </Link>
    </aside>
  );
}