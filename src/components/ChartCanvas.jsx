import React from 'react';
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

// Register chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ChartCanvas({ data }) {
  // Sample fallback data if none provided
  const chartData = data || {
    labels: ['A', 'B', 'C', 'D', 'E'],
    datasets: [
      {
        label: 'Sample Data',
        data: [12, 19, 3, 5, 2],
        backgroundColor: 'rgba(14, 165, 168, 0.7)',
        borderColor: 'rgba(14, 165, 168, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // allows resizing to fit container
    plugins: {
      legend: {
        position: 'top',
        labels: {
          boxWidth: 12,
          font: {
            size: window.innerWidth < 768 ? 10 : 12
          }
        }
      },
      title: {
        display: true,
        text: 'Bar Graph Example',
        font: {
          size: window.innerWidth < 768 ? 14 : 16
        }
      },
      tooltip: {
        titleFont: {
          size: window.innerWidth < 768 ? 10 : 12
        },
        bodyFont: {
          size: window.innerWidth < 768 ? 10 : 12
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: window.innerWidth < 768 ? 10 : 12
          },
          maxRotation: window.innerWidth < 768 ? 45 : 0
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          font: {
            size: window.innerWidth < 768 ? 10 : 12
          }
        }
      },
    },
  };

  return (
    <div className="chart-container" style={{ 
      height: '400px', 
      width: '100%',
      minHeight: '300px',
      maxHeight: '600px'
    }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}