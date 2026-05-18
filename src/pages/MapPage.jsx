import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import { ArrowLeft, Navigation, Timer, AlertTriangle } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const startIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="width:24px;height:24px;background:#CCFF00;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
  iconSize: [24, 24], iconAnchor: [12, 12]
});

const endIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="width:24px;height:24px;background:#FF4444;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
  iconSize: [24, 24], iconAnchor: [12, 12]
});

function MapFitter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords && coords.length > 0) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [coords, map]);
  return null;
}

export default function MapPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { depart, destination, rideId, status } = location.state || {};
  
  const [trips, setTrips] = useState(null);
  const [prices, setPrices] = useState({ efficace: 0, moyen: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    console.log("🗺️ MapPage state:", { depart, destination, rideId, status });
    if (depart && destination) fetchTrips();
    else { setLoading(false); setError("Départ ou destination manquant"); }
  }, [depart, destination]);

  const fetchTrips = async () => {
    try {
      const url = `${API_URL}/api/calculate-trips?startName=${encodeURIComponent(depart)}&endName=${encodeURIComponent(destination)}&rideId=${rideId}`;
      console.log("📡 Fetch:", url);
      
      const response = await fetch(url);
      const data = await response.json();
      console.log("📥 API Response:", data);
      
      if (data.success) {
        setTrips(data.routes);
        setPrices(data.prices || { efficace: 0, moyen: 0 });
        
        // Debug info
        const info = {};
        if (data.routes) {
          info.routesKeys = Object.keys(data.routes);
          if (data.routes.efficace) {
            info.efficaceCount = data.routes.efficace.length;
            info.efficaceFirst = data.routes.efficace[0];
            info.efficaceLast = data.routes.efficace[data.routes.efficace.length - 1];
          }
          if (data.routes.moyen) {
            info.moyenCount = data.routes.moyen.length;
            info.moyenFirst = data.routes.moyen[0];
            info.moyenLast = data.routes.moyen[data.routes.moyen.length - 1];
          }
        }
        setDebugInfo(info);
        console.log("🔍 Debug Info:", info);
      } else {
        setError(data.message || "Erreur API");
      }
    } catch (e) { 
      console.error("❌ Erreur:", e);
      setError(e.message);
    } finally { setLoading(false); }
  };

  const selectRoute = async (choice) => {
    try {
      const price = choice === 1 ? prices.efficace : prices.moyen;
      await fetch(`${API_URL}/api/select-route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId, choiceInt: choice, price })
      });
      setSelectedRoute(choice);
    } catch (e) { alert("Erreur"); }
  };

  const showChoices = status === 'accepte' && !selectedRoute;

  const getCoords = (route, label) => {
    if (!route || !Array.isArray(route) || route.length === 0) {
      console.log(`⚠️ ${label}: vide`);
      return [];
    }
    
    const coords = route.map((p, i) => {
      let lat, lng;
      if (typeof p === 'object' && p !== null) {
        lat = p.latitude ?? p.lat ?? null;
        lng = p.longitude ?? p.lng ?? p.lon ?? null;
      } else if (Array.isArray(p)) {
        [lat, lng] = p;
      }
      if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) return null;
      return [parseFloat(lat), parseFloat(lng)];
    }).filter(c => c !== null);
    
    console.log(`✅ ${label}: ${coords.length} points`);
    return coords;
  };

  const efficaceCoords = trips?.efficace ? getCoords(trips.efficace, 'Efficace') : [];
  const moyenCoords = trips?.moyen ? getCoords(trips.moyen, 'Moyen') : [];
  
  // 🔥 VÉRIFICATION: Si les deux routes ont exactement les mêmes points, c'est un bug backend
  const areRoutesIdentical = efficaceCoords.length > 0 && moyenCoords.length > 0 &&
    efficaceCoords.length === moyenCoords.length &&
    efficaceCoords.every((coord, i) => 
      coord[0] === moyenCoords[i][0] && coord[1] === moyenCoords[i][1]
    );

  const defaultCenter = [-18.9101, 47.5251];
  const mapCenter = efficaceCoords.length > 0 
    ? efficaceCoords[Math.floor(efficaceCoords.length / 2)] 
    : defaultCenter;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      <div className="header">
        <button onClick={() => navigate(-1)} className="header-back">
          <ArrowLeft size={24} />
        </button>
        <h1 className="header-title">Itinéraire</h1>
        <div style={{ width: '40px' }} />
      </div>

      {error && (
        <div style={{ padding: '12px 20px', background: 'rgba(255,68,68,0.2)', borderBottom: '1px solid var(--danger)', color: 'var(--danger)', fontSize: '13px' }}>
          <AlertTriangle size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          {error}
        </div>
      )}

      {/* 🔥 PANNEAU DEBUG */}
      

      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%', background: '#1a1a2e' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {(efficaceCoords.length > 0 || moyenCoords.length > 0) && (
            <MapFitter coords={[...efficaceCoords, ...moyenCoords]} />
          )}
          
          {/* Ligne Moyen (Orange) - dessinée EN PREMIER (derrière) */}
          {moyenCoords.length > 0 && (
            <Polyline 
              positions={moyenCoords} 
              pathOptions={{ color: '#FFA500', weight: 6, opacity: 0.7, lineCap: 'round', lineJoin: 'round' }}
            />
          )}
          
          {/* Ligne Efficace (Vert) - dessinée EN DERNIER (devant) */}
          {efficaceCoords.length > 0 && (
            <>
              <Polyline 
                positions={efficaceCoords} 
                pathOptions={{ color: '#CCFF00', weight: 4, opacity: 0.95, lineCap: 'round', lineJoin: 'round', dashArray: null }}
              />
              <Marker position={efficaceCoords[0]} icon={startIcon}>
                <Popup><strong style={{color:'#000'}}>Départ</strong><br/>{depart}</Popup>
              </Marker>
              <Marker position={efficaceCoords[efficaceCoords.length - 1]} icon={endIcon}>
                <Popup><strong style={{color:'#000'}}>Destination</strong><br/>{destination}</Popup>
              </Marker>
            </>
          )}
        </MapContainer>

        {/* Legend */}
        <div className="map-legend">
          {efficaceCoords.length > 0 && (
            <div className="legend-item">
              <div className="legend-line" style={{ background: '#CCFF00', height: '4px' }} />
              <span className="legend-text">Efficace ({efficaceCoords.length})</span>
            </div>
          )}
          {moyenCoords.length > 0 && (
            <div className="legend-item">
              <div className="legend-line" style={{ background: '#FFA500', height: '4px' }} />
              <span className="legend-text">Moyen ({moyenCoords.length})</span>
            </div>
          )}
        </div>

        <button 
          onClick={() => navigate(-1)}
          style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 1000, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '50%', padding: '12px', cursor: 'pointer', color: 'var(--primary)' }}
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      <div style={{ padding: '20px', background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', padding: '10px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}>
          <span style={{ color: 'var(--primary)' }}>📍 {depart || 'Départ'}</span>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
          <span style={{ color: 'var(--danger)' }}>🏁 {destination || 'Destination'}</span>
        </div>

        {showChoices ? (
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => selectRoute(1)} className="btn btn-primary" style={{ flex: 1, flexDirection: 'column', gap: '4px', height: 'auto', padding: '16px' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '700' }}>Option Efficace</span>
              <span style={{ fontSize: '20px', fontWeight: '800' }}>Lalana 1</span>
            </button>
            <button onClick={() => selectRoute(2)} className="btn btn-secondary" style={{ flex: 1, flexDirection: 'column', gap: '4px', height: 'auto', padding: '16px' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '700' }}>Option Moyen</span>
              <span style={{ fontSize: '20px', fontWeight: '800' }}>Lalana 2</span>
            </button>
          </div>
        ) : selectedRoute ? (
          <div className="badge badge-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            <Navigation size={16} style={{ marginRight: '8px' }} />
            Itinéraire {selectedRoute === 1 ? 'Efficace' : 'Moyen'} choisi
          </div>
        ) : status === 'en_cours' ? (
          <div className="badge badge-info" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            <Timer size={16} style={{ marginRight: '8px' }} />
            🚕 Course en cours
          </div>
        ) : null}
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <p style={{ color: 'var(--primary)', marginTop: '16px' }}>Calcul de l'itinéraire...</p>
        </div>
      )}
    </div>
  );
}