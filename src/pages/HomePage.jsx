import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LogOut, Clock, MapPin, ChevronDown, Search, X, 
  Car, Check, Loader2 
} from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [filteredQuartiers, setFilteredQuartiers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalTarget, setModalTarget] = useState('');
  const [depart, setDepart] = useState('');
  const [destination, setDestination] = useState('');

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => { fetchDrivers(); }, []);

  const fetchDrivers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/available-drivers`);
      const data = await res.json();
      if (data.success) setDrivers(data.drivers);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);
    if (text.trim() === '') { setFilteredQuartiers([]); return; }
    setSearchLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/quartiers/search?q=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (data.success) setFilteredQuartiers(data.results);
    } catch (e) { console.log(e); }
    finally { setSearchLoading(false); }
  };

  const openPicker = (target) => {
    setModalTarget(target);
    setSearchQuery('');
    setFilteredQuartiers([]);
    setShowModal(true);
  };

  const selectQuartier = (name) => {
    if (modalTarget === 'depart') setDepart(name);
    else setDestination(name);
    setShowModal(false);
  };

  const toggleDriver = (email) => {
    setSelectedDrivers(prev => 
      prev.includes(email) 
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const handleBooking = async () => {
    if (!depart || !destination) { alert("Veuillez choisir le trajet."); return; }
    if (selectedDrivers.length === 0) { alert("Sélectionnez un taxi."); return; }

    try {
      const email = localStorage.getItem('userEmail');
      const res = await fetch(`${API_URL}/api/book-ride-multiple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_email: email, driver_emails: selectedDrivers, depart, destination })
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Demande envoyée !");
        setSelectedDrivers([]);
      }
    } catch (e) { alert("Erreur serveur"); }
  };

  const handleLogout = () => {
    if (confirm("Hivoaka ny kaontinao ve ianao?")) {
      localStorage.clear();
      navigate('/');
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{
            width: '65px', 
            height: '65px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: '12px'
          }}>
            <img 
              src={new URL('../assets/Logo_taxiko.png', import.meta.url).href}
              alt="TaxiKo Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }} 
            />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text)' }}>Ho aiza ianao?</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Réservez votre taxi rapidement</p>
        </div>
        
        {/* Boutons de navigation du Header avec écritures */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/history')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              padding: '10px 16px', 
              background: 'var(--bg-card)', 
              borderRadius: '12px', 
              border: '1px solid var(--border)', 
              color: 'var(--primary)', 
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            <Clock size={18} />
            Historique
          </button>
          <button 
            onClick={handleLogout}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              padding: '10px 16px', 
              background: 'var(--bg-card)', 
              borderRadius: '12px', 
              border: '1px solid var(--border)', 
              color: 'var(--danger)', 
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            <LogOut size={18} />
            Quitter
          </button>
        </div>
      </div>

      {/* Search Box - Rétréci et aligné à GAUCHE */}
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        padding: '20px',
        maxWidth: '600px',
        margin: '0 0 24px',
        width: '100%'
      }}>
        <button 
          onClick={() => openPicker('depart')}
          style={{ 
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', cursor: 'pointer', marginBottom: '12px'
          }}
        >
          <MapPin size={18} color="#CCFF00" />
          <span style={{ flex: 1, textAlign: 'left', color: depart ? 'var(--text)' : 'var(--text-dark)', fontSize: '15px' }}>
            {depart || "Point de départ"}
          </span>
          <ChevronDown size={18} color="#555" />
        </button>

        <button 
          onClick={() => openPicker('destination')}
          style={{ 
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', cursor: 'pointer'
          }}
        >
          <MapPin size={18} color="#FF4444" />
          <span style={{ flex: 1, textAlign: 'left', color: destination ? 'var(--text)' : 'var(--text-dark)', fontSize: '15px' }}>
            {destination || "Point d'arrivée"}
          </span>
          <ChevronDown size={18} color="#555" />
        </button>
      </div>

      {/* Drivers Section */}
      <h2 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Chauffeurs Disponibles
      </h2>

      {loading ? (
        <div className="empty-state">
          <Loader2 size={40} className="pulse" style={{ color: 'var(--primary)' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '14px', marginBottom: '24px' }}>
          {drivers.map(driver => {
            const isSelected = selectedDrivers.includes(driver.email);
            return (
              <div
                key={driver.email}
                onClick={() => toggleDriver(driver.email)}
                style={{
                  minWidth: '240px',
                  background: isSelected ? 'rgba(204, 255, 0, 0.05)' : 'var(--bg-card)',
                  border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  padding: '28px 24px',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  textAlign: 'center',
                  position: 'relative'
                }}
              >
                {isSelected && (
                  <div style={{
                    position: 'absolute', top: '14px', right: '14px',
                    width: '26px', height: '26px', borderRadius: '50%',
                    background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Check size={16} color="#000" />
                  </div>
                )}
                <div style={{
                  width: '100px', height: '100px', borderRadius: '50%',
                  background: isSelected ? 'var(--primary)' : 'var(--bg-hover)',
                  margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden',
                  border: isSelected ? 'none' : '1px solid var(--border)'
                }}>
                  {driver.vehicle_photo ? (
                    <img src={`${API_URL}${driver.vehicle_photo}`} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <Car size={44} color={isSelected ? '#000' : '#CCFF00'} />
                  )}
                </div>
                <h3 style={{ color: 'var(--text)', fontSize: '17px', fontWeight: '600', marginBottom: '6px' }}>
                  {driver.nom_complet}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', letterSpacing: '0.5px' }}>{driver.license_plate}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Book Button */}
      {selectedDrivers.length > 0 && (
        <button 
          onClick={handleBooking}
          className="btn btn-primary btn-full btn-lg"
          style={{ position: 'sticky', bottom: '20px', boxShadow: '0 4px 20px rgba(204, 255, 0, 0.3)' }}
        >
          RÉSERVER ({selectedDrivers.length})
        </button>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {modalTarget === 'depart' ? "Lieu de départ" : "Lieu d'arrivée"}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-input)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <Search size={18} color="#CCFF00" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Rechercher un quartier..."
                  style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text)', fontSize: '15px', outline: 'none' }}
                  autoFocus
                />
                {searchLoading && <Loader2 size={18} className="pulse" style={{ color: 'var(--primary)' }} />}
                {searchQuery && !searchLoading && (
                  <button onClick={() => handleSearch('')} style={{ background: 'none', border: 'none', color: 'var(--text-dark)', cursor: 'pointer' }}>
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
            <div className="modal-body">
              {filteredQuartiers.length === 0 ? (
                <div className="empty-state">
                  <p style={{ color: 'var(--text-muted)' }}>
                    {searchQuery.trim() === '' ? "Commencez à taper pour rechercher..." : "Aucun résultat trouvé"}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {filteredQuartiers.map(item => (
                    <button
                      key={item.id}
                      onClick={() => selectQuartier(item.nom)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '14px', background: 'var(--bg-input)',
                        border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                        color: 'var(--text)', cursor: 'pointer', textAlign: 'left',
                        transition: 'var(--transition)'
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                      <MapPin size={18} color="#CCFF00" />
                      <span>{item.nom}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}