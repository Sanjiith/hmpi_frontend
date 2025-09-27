import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [isMobile, setIsMobile] = useState(false);

  // Check screen size on component mount and resize
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize(); // Initial check
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  return (
    <nav className="navbar app-header navbar-expand px-2 px-md-3 py-2 py-md-3">
      <div className="container-fluid">
        {/* Brand with responsive sizing */}
        <Link 
          to="/" 
          className="navbar-brand fw-semibold d-flex align-items-center"
        >
          <span 
            className="brand-gradient"
            style={{
              fontSize: isMobile ? '1.1rem' : '1.25rem',
              whiteSpace: 'nowrap'
            }}
          >
            HYDRO INDEX
          </span>
        </Link>

        {/* Optional: Add mobile menu toggle for future expansion */}
        {isMobile && (
          <button 
            className="navbar-toggler ms-auto" 
            type="button"
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
            aria-controls="navbarNav" 
            aria-expanded="false" 
            aria-label="Toggle navigation"
            style={{
              border: 'none',
              background: 'transparent',
              padding: '4px 8px',
              fontSize: '1.2rem'
            }}
          >
            <span className="navbar-toggler-icon">☰</span>
          </button>
        )}

        {/* Placeholder for future navigation items */}
        <div className="navbar-nav ms-auto d-none d-md-flex">
          {/* Add navigation items here if needed in the future */}
        </div>
      </div>
    </nav>
  );
}