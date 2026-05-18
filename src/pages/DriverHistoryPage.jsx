import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Check, MessageSquare, MapPin, ArrowRight, Loader2 } from 'lucide-react';

export default function DriverHistoryPage() {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => { fetchDriverRides(); }, []);

  const fetchDriverRides = async () => {
    const email = localStorage.getItem('userEmail');
    try {
      const res = await fetch(`${API_URL}/api/driver-history?email=${email}`);
      const data = await res.json();
      if (data.success) setRides(data.rides);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  const updateStatus = async (rideId, nextStatus) => {
    await fetch(`${API_URL}/api/update-ride-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rideId, newStatus: nextStatus })
    });
    fetchDriverRides();
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="header" style={{ margin: '-20px -20px 20px -20px', width: 'calc(100% + 40px)' }}>
        <button onClick={() => navigate(-1)} className="header-back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Mes Courses</h1>
        <div style={{ width: '40px' }} />
      </div>

      {loading ? (
        <div className="empty-state">
          <Loader2 size={40} className="pulse" style={{ color: 'var(--primary)', marginBottom: '16px' }} />
          <p>Chargement...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {rides.map(item => {
            const isTermine = item.statut === 'termine';
            const isEnAttente = item.statut === 'en_attente';
            
            return (
              <div 
                key={item.id} 
                className="card"
                style={{ opacity: isTermine ? 0.6 : 1, borderLeft: '4px solid var(--primary)' }}
              >
                {/* Route */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <MapPin size={16} color="#CCFF00" />
                  <span style={{ color: 'var(--text)', fontWeight: '500', flex: 1 }}>
                    {item.lieu_depart}
                  </span>
                  <ArrowRight size={16} color="var(--text-muted)" />
                  <MapPin size={16} color="#FF4444" />
                  <span style={{ color: 'var(--text)', fontWeight: '500', flex: 1 }}>
                    {item.destination}
                  </span>
                </div>

                {/* Status Badge */}
                <div style={{ marginBottom: '12px' }}>
                  <span className="badge" style={{
                    background: isTermine ? 'rgba(204, 255, 0, 0.1)' : 
                                isEnAttente ? 'rgba(255, 170, 0, 0.1)' : 'rgba(0, 170, 255, 0.1)',
                    color: isTermine ? '#CCFF00' : isEnAttente ? '#FFAA00' : '#00AAFF',
                    border: `1px solid ${isTermine ? '#CCFF00' : isEnAttente ? '#FFAA00' : '#00AAFF'}`
                  }}>
                    {item.statut}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {isEnAttente && (
                    <button
                      onClick={() => updateStatus(item.id, 'accepte')}
                      className="btn btn-primary btn-full"
                    >
                      <Check size={16} />
                      ACCEPTER LA COURSE
                    </button>
                  )}
                  
                  <button
                    onClick={() => navigate(`/driver/chat/${item.id}`)}
                    className="btn btn-secondary btn-full"
                    style={{ 
                      borderColor: isTermine ? '#555' : 'var(--primary)',
                      color: isTermine ? '#555' : 'var(--primary)'
                    }}
                  >
                    <MessageSquare size={16} />
                    {isTermine ? "VOIR L'HISTORIQUE" : "VOIR MESSAGES & COMPTEUR"}
                  </button>
                </div>
              </div>
            );
          })}
          
          {rides.length === 0 && (
            <div className="empty-state">
              <MapPin size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
              <p>Aucune course trouvée.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}