import React, { useState, useMemo, useEffect } from 'react';
import Card from '../components/Card';
import { computeAllIndices } from '../utils/hmpi';
import { addSample } from '../utils/storage';
import { METAL_STANDARDS_MG_L } from '../utils/constants';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const metals = Object.keys(METAL_STANDARDS_MG_L);

export default function SingleSample() {
  const [form, setForm] = useState(() => {
    const obj = { 
      id: String(Date.now()), 
      location: '', 
      lat: '', 
      lng: '', 
      date: new Date().toISOString().slice(0,10) 
    };
    metals.forEach(m => { obj[m] = ''; });
    return obj;
  });

  const [isMobile, setIsMobile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  function sanitize(input) {
    const copy = { ...input };
    metals.forEach(m => { copy[m] = Number(copy[m] || 0); });
    copy.lat = Number(copy.lat || 0);
    copy.lng = Number(copy.lng || 0);
    return copy;
  }

  const indices = useMemo(() => computeAllIndices(sanitize(form)), [form]);

  function onChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function onSave() {
    if (!form.location.trim()) {
      alert('Please enter a location');
      return;
    }

    setIsSaving(true);
    try {
      await addSample(sanitize(form));
      alert('Sample analyzed and saved successfully!');
      
      // Reset form but keep location and coordinates for convenience
      setForm(prev => ({
        id: String(Date.now()),
        location: prev.location, // Keep location
        lat: prev.lat, // Keep coordinates
        lng: prev.lng,
        date: new Date().toISOString().slice(0,10),
        ...metals.reduce((acc, metal) => {
          acc[metal] = '';
          return acc;
        }, {})
      }));
    } catch (error) {
      alert('Error saving sample: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  }

  // Real-time Bar chart data (metal concentrations) with visible colors
  const barChartData = useMemo(() => {
    const colors = [
      'rgba(14, 165, 168, 0.7)',  // teal
      'rgba(59, 130, 246, 0.7)',  // blue
      'rgba(234, 179, 8, 0.7)',   // yellow
      'rgba(239, 68, 68, 0.7)',   // red
      'rgba(168, 85, 247, 0.7)',  // purple
      'rgba(16, 185, 129, 0.7)',  // green
      'rgba(249, 115, 22, 0.7)',  // orange
    ];

    return {
      labels: metals.map(m => m.length > 6 ? m.substring(0, 6) + '...' : m),
      datasets: [
        {
          label: 'Metal Concentration (mg/L)',
          data: metals.map(m => Number(form[m] || 0)),
          backgroundColor: metals.map((_, i) => colors[i % colors.length]),
          borderColor: metals.map((_, i) => colors[i % colors.length].replace('0.7', '1')),
          borderWidth: 1,
        }
      ]
    };
  }, [form]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false 
      },
      title: { 
        display: true, 
        text: 'Metal Concentration (mg/L)',
        color: '#cbd5e1',
        font: {
          size: isMobile ? 14 : 16
        }
      },
      tooltip: {
        titleFont: {
          size: isMobile ? 10 : 12
        },
        bodyFont: {
          size: isMobile ? 10 : 12
        }
      }
    },
    scales: {
      x: { 
        ticks: { 
          color: '#94a3b8',
          font: {
            size: isMobile ? 10 : 12
          },
          maxRotation: isMobile ? 45 : 0
        }, 
        grid: { 
          color: 'rgba(255,255,255,0.1)' 
        } 
      },
      y: { 
        beginAtZero: true, 
        ticks: { 
          color: '#94a3b8',
          font: {
            size: isMobile ? 10 : 12
          }
        }, 
        grid: { 
          color: 'rgba(255,255,255,0.1)' 
        },
        title: {
          display: true,
          text: 'mg/L',
          color: '#94a3b8',
          font: {
            size: isMobile ? 10 : 12
          }
        }
      }
    }
  }), [isMobile]);

  function MetricCard({ title, value, clsObj }) {
    return (
      <Card title={title} className="h-100">
        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between text-center text-sm-start">
          <div className="mb-2 mb-sm-0">
            <div className="display-6 fw-bold text-primary mb-1">{String(value)}</div>
            <div className="small text-muted">Status: {clsObj.label}</div>
          </div>
          <div>
            <span className={`badge text-bg-${clsObj.badge} p-2 px-3 fs-6`}>
              {clsObj.label}
            </span>
          </div>
        </div>
      </Card>
    );
  }

  const chartHeight = isMobile ? '300px' : '350px';

  return (
    <div className="container-fluid">
      <div className="row g-2 g-md-3">
        {/* Sample form (left) */}
        <div className="col-12 col-xl-6">
          <Card title="Sample Details">
            <div className="row g-2">
              <div className="col-12 col-md-6">
                <label className="form-label">Location</label>
                <input 
                  name="location" 
                  value={form.location} 
                  onChange={onChange} 
                  className="form-control form-control-sm" 
                  placeholder="City / Site" 
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Latitude</label>
                <input 
                  name="lat" 
                  value={form.lat} 
                  onChange={onChange} 
                  className="form-control form-control-sm" 
                  placeholder="e.g., 12.97" 
                  type="number"
                  step="any"
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label">Longitude</label>
                <input 
                  name="lng" 
                  value={form.lng} 
                  onChange={onChange} 
                  className="form-control form-control-sm" 
                  placeholder="e.g., 77.59" 
                  type="number"
                  step="any"
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Date</label>
                <input 
                  type="date" 
                  name="date" 
                  value={form.date} 
                  onChange={onChange} 
                  className="form-control form-control-sm" 
                />
              </div>
            </div>
            
            <hr className="my-3" />
            
            <div className="row g-2">
              <div className="col-12">
                <h6 className="text-muted mb-2">Metal Concentrations (mg/L)</h6>
              </div>
              {metals.map((m) => (
                <div key={m} className="col-6 col-md-4 col-lg-3">
                  <label className="form-label small">{m}</label>
                  <input 
                    className="form-control form-control-sm" 
                    placeholder="0.000" 
                    name={m} 
                    value={form[m]} 
                    onChange={onChange}
                    type="number"
                    step="0.001"
                    min="0"
                  />
                </div>
              ))}
            </div>
            
            <div className="mt-3 d-grid">
              <button 
                className="btn btn-brand btn-sm" 
                onClick={onSave}
                disabled={isSaving}
              >
                <i className="bi bi-save me-1"></i>
                {isSaving ? 'Analyzing...' : 'Analyze Sample'}
              </button>
            </div>
          </Card>
        </div>

        {/* Computed indices (right) */}
        <div className="col-12 col-xl-6">
          <div className="row g-2 g-md-3">
            <div className="col-12 col-md-4">
              <MetricCard 
                title="Heavy-Metal Pollution Index (HMPI)" 
                value={indices.HPI} 
                clsObj={indices.HPI_Class} 
              />
            </div>
            <div className="col-12 col-md-4">
              <MetricCard 
                title="Pollution Level Index (PLI)" 
                value={indices.HEI} 
                clsObj={indices.HEI_Class} 
              />
            </div>
            <div className="col-12 col-md-4">
              <MetricCard 
                title="Contamination Factor (CF)" 
                value={indices.Cd} 
                clsObj={indices.Cd_Class} 
              />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="row g-2 g-md-3 mt-2 mt-md-3">
            <div className="col-12">
              <Card title="Quick Summary" className="h-100">
                <div className="row text-center">
                  <div className="col-4">
                    <div className="fw-bold text-info fs-4">
                      {metals.filter(m => parseFloat(form[m] || 0) > 0).length}
                    </div>
                    <div className="text-muted small">Metals Detected</div>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold text-warning fs-4">
                      {metals.filter(m => parseFloat(form[m] || 0) > METAL_STANDARDS_MG_L[m]).length}
                    </div>
                    <div className="text-muted small">Above Standards</div>
                  </div>
                  <div className="col-4">
                    <div className="fw-bold text-success fs-4">
                      {parseFloat(indices.HPI || 0) < 75 ? 'Safe' : 'Unsafe'}
                    </div>
                    <div className="text-muted small">Overall Status</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Bar chart */}
      <div className="row g-2 g-md-3 mt-2 mt-md-3">
        <div className="col-12">
          <Card title="Real-time Visualization">
            <div style={{ height: chartHeight }}>
              <Bar data={barChartData} options={chartOptions} />
            </div>
            <div className="mt-2 text-center text-muted small">
              <i className="bi bi-info-circle me-1"></i>
              Chart updates in real-time as you enter metal concentrations
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}