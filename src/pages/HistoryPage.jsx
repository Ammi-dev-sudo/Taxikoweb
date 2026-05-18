import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MessageCircle, CheckCircle, XCircle, Clock, MapPin, ArrowDown, DollarSign } from 'lucide-react';
import ChatWidget from './ChatWidget'; // Importation du mini-widget Facebook style

export default function HistoryPage() {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en_attente');
  const [myEmail, setMyEmail] = useState('');
  
  // État local pour suivre la course actuellement ouverte dans la boîte de dialogue
  const [activeChatRide, setActiveChatRide] = useState(null);

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => { 
    const email = localStorage.getItem('userEmail');
    setMyEmail(email);
    fetchHistory(); 
  }, []);

  const fetchHistory = async () => {
    try {
      const email = localStorage.getItem('userEmail');
      const response = await fetch(`${API_URL}/api/user-history?email=${email}`);
      const data = await response.json();
      if (data.success) setRides(data.rides);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const filteredRides = rides.filter(ride => ride.statut === activeTab);

  const getTabLabel = (tab) => {
    const labels = {
      en_attente: 'Attente',
      accepte: 'Acceptée',
      en_cours: 'En Cours',
      termine: 'Terminée',
      annule: 'Annulée'
    };
    return labels[tab] || tab;
  };

  const getStatusBadge = (tab) => {
    switch(tab) {
      case 'termine': return { icon: CheckCircle, color: '#CCFF00', label: 'Terminé' };
      case 'annule': return { icon: XCircle, color: '#FF4444', label: 'Annulé' };
      case 'en_cours': return { icon: Clock, color: '#00AAFF', label: 'En Cours' };
      default: return null;
    }
  };

  return (
    <div className="page-container" style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Header */}
      <div className="header" style={{ margin: '-20px -20px 20px -20px', width: 'calc(100% + 40px)' }}>
        <button onClick={() => navigate(-1)} className="header-back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Mes Courses</h1>
        <div style={{ width: '40px' }} />
      </div>

      {/* Tabs */}
      <div className="tab-bar" style={{ display: 'flex', width: '100%', padding: '0', gap: '4px' }}>
        {['en_attente', 'accepte', 'en_cours', 'termine', 'annule'].map((tab) => (
          <button
            key={tab}
            className={`tab-item ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
            style={{ 
              flex: 1, 
              textAlign: 'center', 
              padding: '12px 4px', 
              fontSize: '13px',
              whiteSpace: 'nowrap' 
            }}
          >
            {getTabLabel(tab)}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="empty-state">
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p>Chargement...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredRides.length === 0 ? (
            <div className="empty-state">
              <MapPin size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
              <p>Aucune course dans cette catégorie.</p>
            </div>
          ) : (
            filteredRides.map(item => {
              const statusBadge = getStatusBadge(activeTab);
              return (
                <div 
                  key={item.id} 
                  className="card"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '16px',
                    opacity: item.statut === 'termine' ? 0.6 : 1
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <MapPin size={14} color="#CCFF00" />
                      <span style={{ color: 'var(--text)', fontSize: '14px', fontWeight: '500' }}>
                        {item.lieu_depart}
                      </span>
                    </div>
                    <ArrowDown size={14} color="#555" style={{ marginLeft: '0px', marginBottom: '4px' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <MapPin size={14} color="#FF4444" />
                      <span style={{ color: 'var(--text)', fontSize: '14px', fontWeight: '500' }}>
                        {item.destination}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                      Chauffeur: {item.driver_email}
                    </p>
                    {(item.prix_option_1 > 0 || item.prix_option_2 > 0) && (
                      <p style={{ color: 'var(--primary)', fontSize: '13px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <DollarSign size={14} />
                        {item.choix_itineraire === 1 ? item.prix_option_1 : item.prix_option_2} Ar
                      </p>
                    )}
                  </div>

                  {(activeTab === 'accepte' || activeTab === 'en_cours') && (
                    <button
                      onClick={() => setActiveChatRide(item)} // Ouvre le widget au lieu de naviguer vers une autre page
                      className="btn btn-primary btn-sm"
                    >
                      <MessageCircle size={16} />
                      Message
                    </button>
                  )}

                  {statusBadge && (
                    <div 
                      className="badge"
                      style={{ 
                        background: `${statusBadge.color}22`,
                        color: statusBadge.color,
                        border: `1px solid ${statusBadge.color}`
                      }}
                    >
                      <statusBadge.icon size={12} style={{ marginRight: '4px' }} />
                      {statusBadge.label}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Affichage conditionnel de la petite fenêtre Facebook en bas de la page */}
      {activeChatRide && (
        <ChatWidget 
          ride={activeChatRide} 
          myEmail={myEmail} 
          onClose={() => setActiveChatRide(null)} 
        />
      )}
    </div>
  );
}