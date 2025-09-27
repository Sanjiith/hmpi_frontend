import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function LeafletMap(props) {
  const { markers } = props;
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapDimensions, setMapDimensions] = useState({ width: '100%', height: '320px' });

  // Update map dimensions based on screen size
  useEffect(() => {
    const updateDimensions = () => {
      if (window.innerWidth < 768) {
        // Mobile
        setMapDimensions({ width: '100%', height: '250px' });
      } else if (window.innerWidth < 1024) {
        // Tablet
        setMapDimensions({ width: '100%', height: '300px' });
      } else {
        // Desktop
        setMapDimensions({ width: '100%', height: '320px' });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    
    if (!mapInstanceRef.current) {
      // Adjust zoom level based on screen size
      const baseZoom = window.innerWidth < 768 ? 3.8 : 4.3;
      
      mapInstanceRef.current = L.map(mapRef.current).setView([20.5937, 78.9629], baseZoom);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 18,
        minZoom: 3
      }).addTo(mapInstanceRef.current);

      // Add responsive behavior to map
      mapInstanceRef.current.on('resize', () => {
        mapInstanceRef.current.invalidateSize();
      });
    }

    const map = mapInstanceRef.current;
    const layerGroup = L.layerGroup().addTo(map);

    // Add markers
    (markers || []).forEach((m) => {
      const marker = L.marker([m.lat, m.lng]).addTo(layerGroup);
      marker.bindPopup(`
        <div style="min-width: 120px; max-width: 200px;">
          <strong>${m.name || 'Sample'}</strong><br/>
          HPI: ${m.HPI}
        </div>
      `);
    });

    // Handle map resize on container change
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => { 
      if (map && layerGroup) {
        map.removeLayer(layerGroup); 
      }
    };
  }, [markers]);

  return (
    <div 
      ref={mapRef} 
      className="leaflet-map-container"
      style={{ 
        height: mapDimensions.height, 
        width: mapDimensions.width, 
        borderRadius: '12px', 
        overflow: 'hidden',
        transition: 'height 0.3s ease-in-out'
      }} 
    />
  );
}