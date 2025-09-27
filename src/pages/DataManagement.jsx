import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { loadSamples, removeSample, saveSamples } from '../utils/storage';
import { computeAllIndices } from '../utils/hmpi';
import DatePicker from 'react-date-picker';
import 'react-date-picker/dist/DatePicker.css';
import 'react-calendar/dist/Calendar.css';

// Helper function to return a Bootstrap Badge element with color coding
function getIndexBadge(value, label) {
    const numValue = parseFloat(value);
    let colorClass = 'bg-secondary'; // Default (Used for undefined/uncalculated AND low risk)

    // Placeholder logic for risk assessment (Adjust thresholds as needed)
    if (!isNaN(numValue)) {
        if (numValue < 1) {
            colorClass = 'bg-secondary';
        } else if (numValue >= 1 && numValue < 3) {
            colorClass = 'bg-warning text-dark'; // Moderate risk - Yellow
        } else if (numValue >= 3) {
            colorClass = 'bg-danger';      // High risk - Red
        }
    }

    return <span className={`badge ${colorClass} text-uppercase py-1 px-2`}>{value}</span>;
}

export default function DataManagement() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // New state for date picker
  const [calendarStartDate, setCalendarStartDate] = useState(null);
  const [calendarEndDate, setCalendarEndDate] = useState(null);

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    setRows(loadSamples());
  }, []);

  useEffect(() => {
    setSelectAll(rows.length > 0 && selected.size === rows.length);
  }, [selected, rows]);

  // Sync calendar dates with input dates
  useEffect(() => {
    if (calendarStartDate) {
      const year = calendarStartDate.getFullYear();
      const month = String(calendarStartDate.getMonth() + 1).padStart(2, '0');
      const day = String(calendarStartDate.getDate()).padStart(2, '0');
      setStartDate(`${year}-${month}-${day}`);
    }
  }, [calendarStartDate]);

  useEffect(() => {
    if (calendarEndDate) {
      const year = calendarEndDate.getFullYear();
      const month = String(calendarEndDate.getMonth() + 1).padStart(2, '0');
      const day = String(calendarEndDate.getDate()).padStart(2, '0');
      setEndDate(`${year}-${month}-${day}`);
    }
  }, [calendarEndDate]);

  function refresh() {
    setRows(loadSamples());
    setSelected(new Set());
  }

  function toggleRow(id) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectAll) {
      setSelected(new Set());
      setSelectAll(false);
    } else {
      const allIds = new Set(rows.map(r => r.id));
      setSelected(allIds);
      setSelectAll(true);
    }
  }

  function deleteSelected() {
    if (selected.size === 0) return alert('No rows selected');
    if (!confirm(`Delete ${selected.size} selected samples?`)) return;
    const remaining = rows.filter(r => !selected.has(r.id));
    saveSamples(remaining);
    refresh();
  }

  function deleteByRange() {
    if (!startDate || !endDate) return alert('Provide both start and end date');
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s) || isNaN(e)) return alert('Invalid date(s)');
    if (s > e) return alert('Start date cannot be after end date');
    if (!confirm(`Delete all samples between ${startDate} and ${endDate} (inclusive)?`)) return;
    const remaining = rows.filter(r => {
      const d = r.date ? new Date(r.date) : null;
      if (!d) return true; 
      const dd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      return dd < new Date(s.getFullYear(), s.getMonth(), s.getDate()) || dd > new Date(e.getFullYear(), e.getMonth(), e.getDate());
    });
    saveSamples(remaining);
    refresh();
  }

  function del(id) {
    if (!confirm('Delete this sample?')) return;
    removeSample(id);
    refresh();
  }

  function clearAll() {
    if (!confirm('Clear ALL stored samples? This cannot be undone.')) return;
    saveSamples([]);
    refresh();
  }

  // Mobile-optimized table headers
  const tableHeaders = isMobile ? [
    { key: 'checkbox', label: '', className: 'text-center' },
    { key: 'id', label: 'ID', className: '' },
    { key: 'hmpi', label: 'HMPI', className: 'text-center' },
    { key: 'actions', label: 'Actions', className: 'text-center' }
  ] : [
    { key: 'checkbox', label: '', className: 'text-center' },
    { key: 'id', label: 'ID', className: '' },
    { key: 'location', label: <><i className="bi bi-geo-alt me-1"></i>Location</>, className: '' },
    { key: 'date', label: 'Date', className: '' },
    { key: 'hmpi', label: <><i className="bi bi-radioactive me-1"></i>HMPI</>, className: 'text-center' },
    { key: 'pli', label: <><i className="bi bi-graph-up me-1"></i>PLI</>, className: 'text-center' },
    { key: 'cf', label: <><i className="bi bi-capsule me-1"></i>CF</>, className: 'text-center' },
    { key: 'actions', label: 'Actions', className: 'text-center' }
  ];

  return (
    <div className="container-fluid">
      <div className="row g-2 g-md-3">
        <div className="col-12">
          <Card title={`Stored Samples (${rows.length})`}>
            {/* Controls Section */}
            <div className="d-flex flex-column flex-md-row gap-2 gap-md-3 mb-3">
              <div className="d-flex flex-wrap gap-2">
                <button 
                  className="btn btn-danger btn-sm d-flex align-items-center" 
                  onClick={deleteSelected}
                  disabled={selected.size === 0}
                >
                  <i className="bi bi-trash me-1"></i>
                  {isMobile ? 'Delete' : 'Delete Selected'}
                </button>
                <button 
                  className="btn btn-outline-light btn-sm d-flex align-items-center" 
                  onClick={clearAll}
                  disabled={rows.length === 0}
                >
                  <i className="bi bi-x-circle me-1"></i>
                  {isMobile ? 'Clear All' : 'Clear All Samples'}
                </button>
              </div>
              
              <div className="d-flex flex-column flex-md-row gap-2 gap-md-3 ms-md-auto">
                <div className="d-flex align-items-center gap-2">
                  <label className="form-label mb-0 fw-bold text-info d-none d-md-block">
                    Filter by Date:
                  </label>
                  
                  {/* Start Date Picker */}
                  <div className="d-flex flex-column">
                    <label className="text-info small d-block d-md-none text-center">From</label>
                    <DatePicker 
                      onChange={setCalendarStartDate}
                      value={calendarStartDate}
                      className="bg-dark text-light rounded border border-info"
                      clearIcon={null}
                      calendarIcon={<i className="bi bi-calendar3 text-info"></i>}
                    />
                  </div>

                  {/* End Date Picker */}
                  <div className="d-flex flex-column">
                    <label className="text-info small d-block d-md-none text-center">To</label>
                    <DatePicker 
                      onChange={setCalendarEndDate}
                      value={calendarEndDate}
                      className="bg-dark text-light rounded border border-info"
                      clearIcon={null}
                      calendarIcon={<i className="bi bi-calendar3 text-info"></i>}
                    />
                  </div>

                  <button 
                    className="btn btn-outline-danger btn-sm d-flex align-items-center" 
                    onClick={deleteByRange}
                    disabled={!startDate || !endDate}
                  >
                    <i className="bi bi-calendar-x me-1"></i>
                    {isMobile ? 'Delete' : 'Delete Range'}
                  </button>
                </div>
              </div>
            </div>

            {/* Rest of your table code remains the same */}
            <div className="table-responsive" style={{ maxHeight: isMobile ? '400px' : '600px' }}>
              <table className="table table-dark table-striped table-hover table-sm align-middle">
                <thead className="table-light text-dark fw-bold sticky-top">
                  <tr>
                    {tableHeaders.map(header => (
                      <th key={header.key} className={header.className}>
                        {header.key === 'checkbox' ? (
                          <input 
                            type="checkbox" 
                            checked={selectAll} 
                            onChange={toggleSelectAll}
                            disabled={rows.length === 0}
                          />
                        ) : (
                          header.label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const idx = computeAllIndices(r);
                    
                    return (
                      <tr key={r.id}>
                        <td className="text-center">
                          <input 
                            type="checkbox" 
                            checked={selected.has(r.id)} 
                            onChange={() => toggleRow(r.id)}
                          />
                        </td>
                        
                        <td className="text-muted">
                          <span className="text-truncate d-inline-block" style={{ maxWidth: isMobile ? '80px' : '120px' }}>
                            {String(r.id)}
                          </span>
                        </td>
                        
                        {!isMobile && (
                          <td className="fw-bold text-info">
                            <span className="text-truncate d-inline-block" style={{ maxWidth: '150px' }}>
                              {String(r.location || 'N/A')}
                            </span>
                          </td>
                        )}
                        
                        {!isMobile && (
                          <td className="text-secondary">
                            {String(r.date || 'N/A')}
                          </td>
                        )}
                        
                        <td className="text-center">
                          {getIndexBadge(String(idx.HPI), 'HMPI')}
                        </td>
                        
                        {!isMobile && (
                          <td className="text-center">
                            {getIndexBadge(String(idx.HEI), 'PLI')}
                          </td>
                        )}
                        
                        {!isMobile && (
                          <td className="text-center">
                            {getIndexBadge(String(idx.Cd), 'CF')}
                          </td>
                        )}
                        
                        <td className="text-center">
                          <button 
                            className="btn btn-sm btn-outline-danger border-0" 
                            onClick={() => del(r.id)} 
                            title="Delete Sample"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {rows.length === 0 && (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-inbox display-4 d-block mb-2"></i>
                  <p>No samples stored yet</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}