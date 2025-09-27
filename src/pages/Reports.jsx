import React, { useMemo, useState, useEffect } from 'react';
import Card from '../components/Card';
import { loadSamples } from '../utils/storage';
import { computeAllIndices } from '../utils/hmpi';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

export default function Reports() {
  const samples = loadSamples();
  const [isMobile, setIsMobile] = useState(false);
  const [exporting, setExporting] = useState({ pdf: false, csv: false });

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const computed = useMemo(() =>
    samples.map(s => ({ ...s, ...computeAllIndices(s) })), [samples]);

  async function downloadPDF() {
    if (!computed.length) return alert('No data available for export');
    
    setExporting(prev => ({ ...prev, pdf: true }));
    try {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      
      // Header
      doc.setFontSize(16);
      doc.setTextColor(14, 165, 168); // HYDRO INDEX brand color
      doc.text('HYDRO INDEX - Water Quality Report', 40, 40);
      
      // Report metadata
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 40, 60);
      doc.text(`Total samples: ${computed.length}`, 40, 75);

      const cols = ['ID', 'Location', 'Date', 'HMPI', 'PLI', 'CF'];
      const data = computed.map(r => [
        String(r.id ?? '').substring(0, 8) + (String(r.id ?? '').length > 8 ? '...' : ''),
        String(r.location ?? '').substring(0, 15) + (String(r.location ?? '').length > 15 ? '...' : ''),
        String(r.date ?? '').substring(0, 10),
        String(r.HPI),
        String(r.HEI),
        String(r.Cd)
      ]);

      doc.autoTable({
        head: [cols],
        body: data,
        startY: 90,
        styles: { 
          fontSize: isMobile ? 6 : 8,
          cellPadding: 3
        },
        headStyles: {
          fillColor: [14, 165, 168], // Brand color
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        margin: { top: 90 }
      });

      // Add summary page if there are many records
      if (computed.length > 20) {
        doc.addPage();
        doc.setFontSize(16);
        doc.setTextColor(14, 165, 168);
        doc.text('Report Summary', 40, 40);
        
        // Add some summary statistics
        const avgHPI = (computed.reduce((acc, r) => acc + parseFloat(r.HPI || 0), 0) / computed.length).toFixed(2);
        const unsafeCount = computed.filter(r => parseFloat(r.HPI || 0) >= 75).length;
        
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(`Average HMPI: ${avgHPI}`, 40, 70);
        doc.text(`Unsafe samples (HMPI ≥ 75): ${unsafeCount}`, 40, 85);
        doc.text(`Safe samples: ${computed.length - unsafeCount}`, 40, 100);
      }

      doc.save('hydro_index_report.pdf');
    } catch (error) {
      alert('Error generating PDF: ' + error.message);
    } finally {
      setExporting(prev => ({ ...prev, pdf: false }));
    }
  }

  async function downloadCSV() {
    if (!computed.length) return alert('No data available for export');
    
    setExporting(prev => ({ ...prev, csv: true }));
    try {
      const csvData = computed.map(r => ({
        ID: r.id,
        Location: r.location,
        Date: r.date,
        HMPI: r.HPI,
        PLI: r.HEI,
        CF: r.Cd,
        Lat: r.lat,
        Lng: r.lng
      }));
      
      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; 
      a.download = `hydro_index_report_${new Date().toISOString().split('T')[0]}.csv`; 
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Error generating CSV: ' + error.message);
    } finally {
      setExporting(prev => ({ ...prev, csv: false }));
    }
  }

  // Mobile-optimized table headers
  const tableHeaders = isMobile ? [
    { key: 'id', label: 'ID' },
    { key: 'hmpi', label: 'HMPI' },
    { key: 'pli', label: 'PLI' },
    { key: 'cf', label: 'CF' }
  ] : [
    { key: 'id', label: 'ID' },
    { key: 'location', label: 'Location' },
    { key: 'date', label: 'Date' },
    { key: 'hmpi', label: 'HMPI' },
    { key: 'pli', label: 'PLI' },
    { key: 'cf', label: 'CF' }
  ];

  return (
    <div className="container-fluid">
      <div className="row g-2 g-md-3">
        {/* Export Controls */}
        <div className="col-12 col-md-6 col-lg-4">
          <Card title="Report Export" className="h-100">
            <div className="d-flex flex-column gap-3">
              <div>
                <h6 className="text-muted mb-2">Export Format</h6>
                <div className="d-grid gap-2">
                  <button 
                    className="btn btn-brand d-flex align-items-center justify-content-center gap-2"
                    onClick={downloadPDF}
                    disabled={exporting.pdf || computed.length === 0}
                  >
                    <i className="bi bi-file-earmark-pdf"></i>
                    {exporting.pdf ? 'Generating...' : 'PDF Report'}
                    {exporting.pdf && <div className="spinner-border spinner-border-sm" role="status"></div>}
                  </button>
                  
                  <button 
                    className="btn btn-outline-light d-flex align-items-center justify-content-center gap-2"
                    onClick={downloadCSV}
                    disabled={exporting.csv || computed.length === 0}
                  >
                    <i className="bi bi-filetype-csv"></i>
                    {exporting.csv ? 'Generating...' : 'CSV Data'}
                    {exporting.csv && <div className="spinner-border spinner-border-sm" role="status"></div>}
                  </button>
                </div>
              </div>
              
              <div className="border-top pt-3">
                <h6 className="text-muted mb-2">Report Info</h6>
                <div className="small">
                  <div className="d-flex justify-content-between">
                    <span>Total Samples:</span>
                    <span className="fw-bold">{computed.length}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Export Ready:</span>
                    <span className={computed.length > 0 ? 'text-success' : 'text-warning'}>
                      {computed.length > 0 ? 'Yes' : 'No data'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Data Preview */}
        <div className="col-12 col-md-6 col-lg-8">
          <Card 
            title={
              <div className="d-flex justify-content-between align-items-center">
                <span>Data Preview</span>
                <span className="badge bg-info">{computed.length} samples</span>
              </div>
            }
          >
            {computed.length > 0 ? (
              <div className="table-responsive" style={{ maxHeight: isMobile ? '400px' : '500px' }}>
                <table className="table table-dark table-striped table-sm align-middle">
                  <thead>
                    <tr>
                      {tableHeaders.map(header => (
                        <th key={header.key}>{header.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {computed.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <span className="text-truncate d-inline-block" style={{ maxWidth: isMobile ? '80px' : '120px' }}>
                            {String(r.id ?? 'N/A')}
                          </span>
                        </td>
                        {!isMobile && (
                          <>
                            <td>
                              <span className="text-truncate d-inline-block" style={{ maxWidth: '150px' }}>
                                {String(r.location ?? 'N/A')}
                              </span>
                            </td>
                            <td>{String(r.date ?? 'N/A')}</td>
                          </>
                        )}
                        <td className={parseFloat(r.HPI) >= 75 ? 'text-danger fw-bold' : ''}>
                          {String(r.HPI)}
                        </td>
                        <td>{String(r.HEI)}</td>
                        <td>{String(r.Cd)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-muted py-5">
                <i className="bi bi-file-earmark-excel display-4 d-block mb-3"></i>
                <h5>No data available</h5>
                <p className="mb-0">Analyze some samples to generate reports</p>
              </div>
            )}
          </Card>
        </div>

        {/* Quick Stats */}
        {computed.length > 0 && (
          <div className="col-12">
            <Card title="Quick Statistics">
              <div className="row text-center">
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-primary display-6">{computed.length}</div>
                  <div className="text-muted small">Total Samples</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-warning display-6">
                    {computed.filter(r => parseFloat(r.HPI || 0) >= 75).length}
                  </div>
                  <div className="text-muted small">Unsafe (HMPI ≥ 75)</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-info display-6">
                    {(computed.reduce((acc, r) => acc + parseFloat(r.HPI || 0), 0) / computed.length).toFixed(1)}
                  </div>
                  <div className="text-muted small">Avg HMPI</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="fw-bold text-success display-6">
                    {new Set(computed.map(r => r.date)).size}
                  </div>
                  <div className="text-muted small">Unique Dates</div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}