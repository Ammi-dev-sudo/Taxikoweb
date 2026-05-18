import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Settings, Moon, User, MapPin, Radio, Check, X, 
  Star, DollarSign, Car, List, Loader2 
} from 'lucide-react';

export default function DriverDashboardPage() {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [driverName, setDriverName] = useState("Chauffeur");
  const [totalRides, setTotalRides] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    loadProfile();
    loadStats();
    let interval;
    if (isOnline) {
      fetchRequests();
      interval = setInterval(fetchRequests, 5000);
    } else {
      setRequests([]);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const loadProfile = () => {
    const name = localStorage.getItem('userName');
    if (name) setDriverName(name);
  };

  const loadStats = async () => {
    try {
      const email = localStorage.getItem('userEmail');
      if (!email) return;
      const response = await fetch(`${API_URL}/api/driver-stats/${email}`);
      const data = await response.json();
      if (data.success) {
        setTotalRides(data.totalRides || 0);
        setTotalEarnings(data.totalEarnings || 0);
      }
    } catch (e) { console.error(e); }
  };

  const fetchRequests = async () => {
    try {
      const email = localStorage.getItem('userEmail');
      const response = await fetch(`${API_URL}/api/driver-requests?email=${email}`);
      const data = await response.json();
      if (data.success) setRequests(data.requests);
    } catch (e) { console.error(e); }
  };

  const handleAction = async (item, action) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/ride-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: item.id, action })
      });
      
      const data = await response.json();
      if (data.success) {
        if (action === 'accept') {
          alert("✅ Course Acceptée");
          navigate('/map', { state: { 
            rideId: item.id,
            depart: item.lieu_depart,
            destination: item.destination
          }});
        }
        fetchRequests();
      } else {
        alert(data.message || "Action impossible");
      }
    } catch (e) {
      alert("Connexion au serveur impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Bonjour,</p>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)' }}>{driverName}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: isOnline ? '#00FF64' : '#FF4444',
              boxShadow: isOnline ? '0 0 8px #00FF64' : 'none'
            }} />
            <span style={{ 
              color: isOnline ? '#00FF64' : 'var(--text-muted)', 
              fontSize: '12px', 
              fontWeight: '600',
              textTransform: 'uppercase'
            }}>
              {isOnline ? "En Ligne" : "Hors Ligne"}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={() => navigate('/driver/account')}
            style={{ 
              padding: '10px', background: 'var(--bg-card)', borderRadius: '12px',
              border: '1px solid var(--border)', color: 'var(--primary)', cursor: 'pointer'
            }}
          >
            <Settings size={22} />
          </button>
          
          {/* Toggle Switch */}
          <div 
            className={`switch ${isOnline ? 'active' : ''}`}
            onClick={() => setIsOnline(!isOnline)}
          >
            <div className="switch-thumb" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '4px' }}>
            <Car size={20} color="#CCFF00" />
            <span className="stat-value">{totalRides}</span>
          </div>
          <p className="stat-label">Courses</p>
        </div>
        <div className="stat-box" style={{ borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '4px' }}>
            <Star size={20} color="#CCFF00" />
            <span className="stat-value">5.0</span>
          </div>
          <p className="stat-label">Note</p>
        </div>
        <div className="stat-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '4px' }}>
            <DollarSign size={20} color="#CCFF00" />
            <span className="stat-value">{totalEarnings}</span>
          </div>
          <p className="stat-label">Ar Gagné</p>
        </div>
      </div>

      {/* Menu */}
      <button 
        onClick={() => navigate('/driver/history')}
        className="card"
        style={{ 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px',
          marginBottom: '24px',
          cursor: 'pointer',
          textAlign: 'left'
        }}
      >
        <div style={{
          width: '50px', height: '50px', borderRadius: '14px',
          background: 'rgba(204, 255, 0, 0.1)', display: 'flex',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <List size={24} color="#CCFF00" />
        </div>
        <div>
          <h3 style={{ color: 'var(--text)', fontSize: '16px', fontWeight: '600' }}>
            Gestion des Courses & Messages
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '2px' }}>
            Voir l'historique et les messages
          </p>
        </div>
      </button>

      {/* Requests Section */}
      <h2 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Demandes de course
      </h2>

      {isOnline ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {requests.length === 0 ? (
            <div className="empty-state">
              <Loader2 size={40} className="pulse" style={{ color: 'var(--primary)', marginBottom: '16px' }} />
              <p>Recherche de passagers...</p>
            </div>
          ) : (
            requests.map(item => (
              <div key={item.id} className="card">
                {/* User Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div style={{
                    width: '45px', height: '45px', borderRadius: '50%',
                    background: 'rgba(204, 255, 0, 0.1)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                  }}>
                    <User size={22} color="#CCFF00" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ color: 'var(--text)', fontSize: '15px', fontWeight: '600' }}>
                      {item.client_email ? item.client_email.split('@')[0] : "Client"}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Nouveau passager</p>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: '600' }}>--- Ar</span>
                </div>

                {/* Route */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', padding: '12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <Radio size={14} color="#CCFF00" />
                    <div style={{ width: '2px', height: '24px', background: 'var(--border)' }} />
                    <MapPin size={14} color="#FF4444" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'var(--text)', fontSize: '13px', fontWeight: '500' }}>De: {item.lieu_depart}</p>
                    <p style={{ color: 'var(--text)', fontSize: '13px', fontWeight: '500', marginTop: '8px' }}>Vers: {item.destination}</p>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => handleAction(item, 'decline')}
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                  >
                    <X size={16} />
                    Refuser
                  </button>
                  <button
                    onClick={() => handleAction(item, 'accept')}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    <Check size={16} />
                    Accepter
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="empty-state" style={{ padding: '80px 20px' }}>
          <Moon size={80} style={{ color: 'var(--bg-hover)', marginBottom: '20px' }} />
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.6' }}>
            Vous ne recevez aucune demande<br />tant que vous êtes hors ligne.
          </p>
        </div>
      )}

      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
        </div>
      )}
    </div>
  );
}