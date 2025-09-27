// src/utils/constants.js

// Metal standard values (mg/L) based on WHO / EPA guidelines
export const METAL_STANDARDS_MG_L = {
  Pb: 0.01,   // Lead
  Cd: 0.003,  // Cadmium
  Cr: 0.05,   // Chromium
  As: 0.01,   // Arsenic
  Hg: 0.001,  // Mercury
  Ni: 0.07,   // Nickel
  Cu: 2.0,    // Copper
};

// Metal weights for HPI calculation (based on toxicity)
export const DEFAULT_WEIGHTS = {
  Pb: 1.5,   // Lead - higher weight due to toxicity
  Cd: 1.8,   // Cadmium - very toxic
  Cr: 1.2,   // Chromium
  As: 1.7,   // Arsenic - highly toxic
  Hg: 1.9,   // Mercury - very toxic
  Ni: 1.1,   // Nickel
  Cu: 1.0,   // Copper - less toxic
};

// Metal standard structure for HPI calculation
export const METAL_STANDARDS = {
  Pb: { standard: 0.01, ideal: 0 },
  Cd: { standard: 0.003, ideal: 0 },
  Cr: { standard: 0.05, ideal: 0 },
  As: { standard: 0.01, ideal: 0 },
  Hg: { standard: 0.001, ideal: 0 },
  Ni: { standard: 0.07, ideal: 0 },
  Cu: { standard: 2.0, ideal: 0 },
};

// Labels for charts and UI
export const METAL_LABELS = {
  Pb: "Lead (Pb)",
  Cd: "Cadmium (Cd)",
  Cr: "Chromium (Cr)",
  As: "Arsenic (As)",
  Hg: "Mercury (Hg)",
  Ni: "Nickel (Ni)",
  Cu: "Copper (Cu)",
};

// Colors for graphs/charts
export const METAL_COLORS = {
  Pb: "#ef4444",   // red
  Cd: "#f59e0b",   // amber
  Cr: "#3b82f6",   // blue
  As: "#8b5cf6",   // violet
  Hg: "#06b6d4",   // cyan
  Ni: "#22c55e",   // green
  Cu: "#eab308",   // yellow
};

// Utility: return threshold value for given metal
export function getStandardLimit(metal) {
  return METAL_STANDARDS_MG_L[metal] || null;
}

// Utility: check if value exceeds limit
export function isExceedingStandard(metal, value) {
  const limit = getStandardLimit(metal);
  if (limit == null) return false;
  return value > limit;
}

// Water quality classification thresholds
export const WATER_QUALITY_CLASSES = {
  HPI: {
    excellent: { max: 25, label: 'Excellent', color: 'success' },
    good: { max: 50, label: 'Good', color: 'info' },
    poor: { max: 75, label: 'Poor', color: 'warning' },
    unsuitable: { max: Infinity, label: 'Unsuitable', color: 'danger' }
  },
  HEI: {
    low: { max: 10, label: 'Low', color: 'success' },
    medium: { max: 20, label: 'Medium', color: 'warning' },
    high: { max: Infinity, label: 'High', color: 'danger' }
  },
  Cd: {
    low: { max: 1, label: 'Low', color: 'success' },
    medium: { max: 3, label: 'Medium', color: 'warning' },
    high: { max: Infinity, label: 'High', color: 'danger' }
  }
};