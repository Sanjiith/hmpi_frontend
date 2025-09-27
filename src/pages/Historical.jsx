import React, { useMemo, useState, useEffect } from 'react';
import Card from '../components/Card';
import ChartCanvas from '../components/ChartCanvas';
import LeafletMap from '../components/LeafletMap';
import { loadSamples } from '../utils/storage';
import { computeAllIndices } from '../utils/hmpi';

export default function Historical() {
  const samples = loadSamples();
  const [isMobile, setIsMobile] = useState(false);
  const [chartType, setChartType] = useState('bar');

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const byDate = useMemo(() => {
    const m = new Map();
    samples.forEach((s) => {
      const d = s.date || 'NA';
      if (!m.has(d)) m.set(d, []);
      m.get(d).push(s);
    });
    const entries = Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    return entries.map(([date, arr]) => ({
      date,
      avgHPI: Math.round(arr.reduce((acc, s) => acc + computeAllIndices(s).HPI, 0) / arr.length),
      sampleCount: arr.length
    }));
  }, [samples]);

  const chartData = useMemo(() => ({
    labels: byDate.map(d => {
      // Format date for better readability on mobile
      if (isMobile && d.date !== 'NA') {
        try {
          const dateObj = new Date(d.date);
          return dateObj.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
          });
        } catch {
          return d.date;
        }
      }
      return d.date;
    }),
    datasets: [{
      type: chartType,
      label: 'Avg HMPI',
      data: byDate.map(d => d.avgHPI),
      backgroundColor: chartType === 'bar' ? 'rgba(99,102,241,0.5)' : 'rgba(99,102,241,0.3)',
      borderColor: 'rgba(99,102,241,1)',
      borderWidth: chartType === 'line' ? 2 : 0,
      tension: 0.4,
      pointRadius: isMobile ? 3 : 4,
      pointHoverRadius: isMobile ? 5 : 6
    }]
  }), [byDate, chartType, isMobile]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#cbd5e1',
          font: {
            size: isMobile ? 10 : 12
          }
        }
      },
      tooltip: {
        titleFont: {
          size: isMobile ? 10 : 12
        },
        bodyFont: {
          size: isMobile ? 10 : 12
        },
        callbacks: {
          afterLabel: function(context) {
            const dataIndex = context.dataIndex;
            const sampleCount = byDate[dataIndex]?.sampleCount;
            return sampleCount ? `Samples: ${sampleCount}` : '';
          }
        }
      },
      title: {
        display: true,
        text: 'Historical HMPI Trend',
        font: {
          size: isMobile ? 14 : 16
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#94a3b8',
          font: {
            size: isMobile ? 9 : 11
          },
          maxRotation: isMobile ? 45 : 0
        }
      },
      y: {
        ticks: {
          color: '#94a3b8',
          font: {
            size: isMobile ? 9 : 11
          }
        },
        title: {
          display: true,
          text: 'HMPI Score',
          color: '#94a3b8',
          font: {
            size: isMobile ? 10 : 12
          }
        }
      }
    }
  }), [isMobile, byDate]);

  const markers = useMemo(() => samples
    .filter(s => s.lat && s.lng)
    .map(s => ({ 
      lat: s.lat, 
      lng: s.lng, 
      HPI: computeAllIndices(s).HPI, 
      name: s.location || s.id,
      date: s.date || 'Unknown date'
    })),
    [samples]
  );

  // Chart height based on screen size
  const chartHeight = isMobile ? '300px' : '400px';

  return (
    <div className="container-fluid">
      <div className="row g-2 g-md-3">
        {/* Chart Type Selector */}
        {byDate.length > 0 && (
          <div className="col-12">
            <Card title="Chart Configuration" className="mb-0">
              <div className="d-flex align-items-center gap-3">
                <label className="form-label mb-0 text-muted">Chart Type:</label>
                <div className="btn-group btn-group-sm" role="group">
                  <button
                    type="button"
                    className={`btn ${chartType === 'bar' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setChartType('bar')}
                  >
                    <i className="bi bi-bar-chart me-1"></i>
                    Bar
                  </button>
                  <button
                    type="button"
                    className={`btn ${chartType === 'line' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setChartType('line')}
                  >
                    <i className="bi bi-graph-up me-1"></i>
                    Line
                  </button>
                </div>
                <div className="ms-auto text-muted small">
                  <i className="bi bi-info-circle me-1"></i>
                  {byDate.length} date groups, {samples.length} total samples
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <div className="col-12 col-xl-8">
          <Card 
            title={
              <div className="d-flex justify-content-between align-items-center">
                <span>Historical Trend (Avg by Date)</span>
                {byDate.length > 0 && (
                  <span className="badge bg-primary">
                    {samples.length} samples
                  </span>
                )}
              </div>
            }
          >
            {byDate.length > 0 ? (
              <div style={{ height: chartHeight }}>
                <ChartCanvas data={chartData} options={chartOptions} />
              </div>
            ) : (
              <div className="text-center text-muted py-5">
                <i className="bi bi-calendar-x display-4 d-block mb-3"></i>
                <h5>No historical data available</h5>
                <p className="mb-0">Analyze some samples to see historical trends</p>
              </div>
            )}
          </Card>
        </div>

        <div className="col-12 col-xl-4">
          <Card 
            title={
              <div className="d-flex justify-content-between align-items-center">
                <span>Geographical Distribution</span>
                {markers.length > 0 && (
                  <span className="badge bg-info">
                    {markers.length} locations
                  </span>
                )}
              </div>
            }
          >
            {markers.length > 0 ? (
              <LeafletMap markers={markers} />
            ) : (
              <div className="text-center text-muted py-4">
                <i className="bi bi-map display-4 d-block mb-3"></i>
                <p className="mb-0">No location data available</p>
              </div>
            )}
          </Card>
        </div>

        {/* Statistics Summary */}
        {byDate.length > 0 && (
          <div className="col-12">
            <Card title="Summary Statistics">
              <div className="row text-center">
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-primary display-6">{byDate.length}</div>
                  <div className="text-muted small">Date Groups</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-info display-6">{samples.length}</div>
                  <div className="text-muted small">Total Samples</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-warning display-6">
                    {Math.max(...byDate.map(d => d.avgHPI))}
                  </div>
                  <div className="text-muted small">Max HMPI</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-success display-6">
                    {Math.min(...byDate.map(d => d.avgHPI))}
                  </div>
                  <div className="text-muted small">Min HMPI</div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}