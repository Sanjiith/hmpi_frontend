import React, { useMemo, useState, useEffect } from 'react';
import Card from '../components/Card';
import LeafletMap from '../components/LeafletMap';
import { loadSamples } from '../utils/storage';
import { computeAllIndices } from '../utils/hmpi';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard() {
  const samples = loadSamples();
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Compute basic metrics
  const metrics = useMemo(() => {
    if (!samples.length) return { count: 0, unsafe: 0, avgHPI: 0 };
    const indices = samples.map(s => computeAllIndices(s));
    const avgHPI = Math.round(indices.reduce((a, i) => a + (i.HPI || 0), 0) / samples.length);
    const unsafe = indices.filter(i => i.HPI >= 75).length;
    return { count: samples.length, unsafe, avgHPI };
  }, [samples]);

  // Line chart data with responsive settings
  const lineChartData = useMemo(() => {
    if (!samples.length) return { labels: [], datasets: [] };
    const labels = samples.slice(-12).map(s => s.date || s.id);
    const values = samples.slice(-12).map(s => computeAllIndices(s).HPI || 0);
    return {
      labels,
      datasets: [{
        label: 'HPI (last entries)',
        data: values,
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34,211,238,0.2)',
        tension: 0.35,
        fill: true,
        pointRadius: isMobile ? 3 : 4,
        pointHoverRadius: isMobile ? 5 : 6
      }]
    };
  }, [samples, isMobile]);

  // Pie chart data with responsive settings
  const pieChartData = useMemo(() => {
    const unsafeCount = metrics.unsafe;
    const safeCount = metrics.count - unsafeCount;
    return {
      labels: ['Safe Samples', 'Unsafe Samples (HPI ≥ 75)'],
      datasets: [{
        data: [safeCount, unsafeCount],
        backgroundColor: ['#34d399', '#f87171'],
        borderColor: ['#059669', '#b91c1c'],
        borderWidth: 1
      }]
    };
  }, [metrics]);

  // Chart options with responsive configurations
  const lineChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { 
        labels: { 
          color: '#cbd5e1', 
          onClick: null,
          font: {
            size: isMobile ? 10 : 12
          }
        } 
      },
      tooltip: { 
        enabled: true,
        titleFont: { size: isMobile ? 10 : 12 },
        bodyFont: { size: isMobile ? 10 : 12 }
      },
      title: { 
        display: true, 
        text: 'HPI Trend',
        font: { size: isMobile ? 14 : 16 }
      }
    },
    scales: {
      x: { 
        ticks: { 
          color: '#94a3b8',
          font: { size: isMobile ? 10 : 12 },
          maxRotation: isMobile ? 45 : 0
        } 
      },
      y: { 
        ticks: { 
          color: '#94a3b8',
          font: { size: isMobile ? 10 : 12 }
        } 
      }
    }
  }), [isMobile]);

  const pieChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: isMobile ? 'top' : 'bottom', 
        labels: { 
          color: '#cbd5e1', 
          boxWidth: isMobile ? 15 : 20,
          font: { size: isMobile ? 10 : 12 }
        } 
      },
      tooltip: { 
        enabled: true,
        titleFont: { size: isMobile ? 10 : 12 },
        bodyFont: { size: isMobile ? 10 : 12 }
      },
      title: { 
        display: true, 
        text: 'Safe vs Unsafe Samples',
        font: { size: isMobile ? 14 : 16 }
      }
    }
  }), [isMobile]);

  // Map markers
  const markers = useMemo(() => samples
    .filter(s => s.lat && s.lng)
    .map(s => ({ lat: s.lat, lng: s.lng, HPI: computeAllIndices(s).HPI, name: s.location || s.id })),
    [samples]
  );

  // Chart height based on screen size
  const chartHeight = isMobile ? '280px' : '350px';

  return (
    <div className="container-fluid">
      {/* KPI Cards */}
      <div className="row g-2 g-md-3">
        <div className="col-12 col-sm-6 col-md-4">
          <Card title="Total Samples" className="h-100">
            <div className="kpi-value display-6 fw-bold text-primary">
              {metrics.count}
            </div>
            <div className="kpi-label small text-muted">Samples Collected</div>
          </Card>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <Card title="Avg HMPI" className="h-100">
            <div className="kpi-value display-6 fw-bold text-info">
              {metrics.avgHPI}
            </div>
            <div className="kpi-label small text-muted">Average Index</div>
          </Card>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <Card title="Unsafe Samples (HMPI ≥ 75)" className="h-100">
            <div className="kpi-value display-6 fw-bold text-danger">
              {metrics.unsafe}
            </div>
            <div className="kpi-label small text-muted">Require Attention</div>
          </Card>
        </div>
      </div>

      {/* Charts */}
      <div className="row g-2 g-md-3 mt-2 mt-md-3">
        {/* Line Chart */}
        <div className="col-12 col-xl-6">
          <Card title="Recent HMPI Trend" className="h-100">
            <div style={{ height: chartHeight }}>
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </Card>
        </div>

        {/* Pie Chart */}
        <div className="col-12 col-xl-6">
          <Card title="Sample Safety Distribution" className="h-100">
            <div style={{ height: chartHeight }}>
              <Pie data={pieChartData} options={pieChartOptions} />
            </div>
          </Card>
        </div>
      </div>

      {/* Map */}
      <div className="row g-2 g-md-3 mt-2 mt-md-3">
        <div className="col-12">
          <Card title="Geographical Distribution">
            <LeafletMap markers={markers} />
          </Card>
        </div>
      </div>

      {/* Empty State */}
      {samples.length === 0 && (
        <div className="row mt-3">
          <div className="col-12">
            <Card title="Welcome to HYDRO INDEX">
              <div className="text-center py-5">
                <i className="bi bi-droplet display-1 text-muted d-block mb-3"></i>
                <h4 className="text-muted">No samples yet</h4>
                <p className="text-muted">Start by analyzing single samples or uploading batch data</p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}