import React, { useState } from 'react';
import Card from '../components/Card';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { computeAllIndices } from '../utils/hmpi';
import { addSample } from '../utils/storage';

export default function BatchProcessing() {
  const [rows, setRows] = useState([]);
  const [computedRows, setComputedRows] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  function parseCSV(file) {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => setRows(res.data)
    });
  }

  function parseExcel(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(ws);
      setRows(data);
    };
    reader.readAsArrayBuffer(file);
  }

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.endsWith('.csv')) parseCSV(file);
    else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) parseExcel(file);
    else alert('Upload CSV or Excel');
  }

  async function analyzeSamples() {
    if (!rows.length) return alert('Please upload a file first');
    
    setIsProcessing(true);
    try {
      const computed = rows.map((r) => {
        const indices = computeAllIndices(r);
        return { ...r, ...indices };
      });
      setComputedRows(computed);

      // Save analyzed samples
      computed.forEach((r) =>
        addSample({
          ...r,
          id: r.id || String(Date.now() + Math.random()),
          lat: Number(r.lat || 0),
          lng: Number(r.lng || 0)
        })
      );
      alert('Samples analyzed and saved');
    } catch (error) {
      alert('Error analyzing samples: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  }

  function downloadCSV() {
    if (!computedRows.length) return alert('Analyze samples first');
    const csvData = computedRows.map(r => ({
      HMPI: r.HPI,
      PLI: r.HEI,
      CF: r.Cd
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; 
    a.download = 'batch_results.csv'; 
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPDF() {
    if (!computedRows.length) return alert('Analyze samples first');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.text('HYDRO INDEX - Batch Results', 40, 40);
    const cols = ['HMPI', 'PLI', 'CF'];
    const body = computedRows.map(r => [String(r.HPI), String(r.HEI), String(r.Cd)]);
    doc.autoTable({
      head: [cols],
      body,
      startY: 60,
      styles: { fontSize: 8 },
      theme: 'grid'
    });
    doc.save('batch_results.pdf');
  }

  const displayRows = computedRows.length ? computedRows : rows;
  const headers = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <div className="container-fluid">
      <div className="row g-3">
        {/* Upload Card */}
        <div className="col-12 col-lg-6">
          <Card title="Upload CSV/Excel for Batch Processing">
            <input 
              type="file" 
              className="form-control form-control-sm" 
              accept=".csv,.xlsx,.xls" 
              onChange={onFile}
            />
            <div className="mt-3 d-grid gap-2 d-md-flex justify-content-md-end">
              <button 
                className="btn btn-brand btn-sm" 
                onClick={analyzeSamples}
                disabled={isProcessing || !rows.length}
              >
                <i className="bi bi-save me-1"></i>
                {isProcessing ? 'Analyzing...' : 'Analyze Samples'}
              </button>
            </div>
          </Card>
        </div>

        {/* Download Actions Card */}
        {computedRows.length > 0 && (
          <div className="col-12 col-lg-6">
            <Card title="Download Results">
              <div className="d-flex flex-column flex-md-row gap-2">
                <button 
                  className="btn btn-outline-light btn-sm flex-fill" 
                  onClick={downloadCSV}
                >
                  <i className="bi bi-filetype-csv me-1"></i>
                  Download CSV
                </button>
                <button 
                  className="btn btn-outline-light btn-sm flex-fill" 
                  onClick={downloadPDF}
                >
                  <i className="bi bi-filetype-pdf me-1"></i>
                  Download PDF
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Results Table Card */}
        <div className="col-12">
          <Card title={`Parsed Rows (${displayRows.length})`}>
            <div className="table-responsive" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <table className="table table-dark table-striped table-sm align-middle">
                <thead>
                  <tr>
                    {headers.map(k => (
                      <th key={k} className="text-nowrap">
                        {k}
                      </th>
                    ))}
                    {computedRows.length > 0 && (
                      <>
                        <th>HMPI</th>
                        <th>PLI</th>
                        <th>CF</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {displayRows.map((r, idx) => (
                    <tr key={idx}>
                      {headers.map(k => (
                        <td key={k} className="text-nowrap">
                          <span className="text-truncate d-inline-block" style={{ maxWidth: '150px' }}>
                            {String(r[k] || '')}
                          </span>
                        </td>
                      ))}
                      {computedRows.length > 0 && (
                        <>
                          <td>{String(r.HPI || '')}</td>
                          <td>{String(r.HEI || '')}</td>
                          <td>{String(r.Cd || '')}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {displayRows.length === 0 && (
              <div className="text-center text-muted py-4">
                <i className="bi bi-inbox display-4 d-block"></i>
                No data uploaded yet
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}