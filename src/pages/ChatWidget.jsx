import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Route, Map, X, Clock } from 'lucide-react';

export default function ChatWidget({ ride, onClose, myEmail }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [rideStatus, setRideStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const messagesEndRef = useRef(null);

  const API_URL = "http://192.168.1.69:3000";
  const TARIF_MIN = 200;

  useEffect(() => {
    if (!ride?.id) return;
    
    fetchMessages();
    checkRideLiveStatus();
    
    const interval = setInterval(() => {
      fetchMessages();
      checkRideLiveStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [ride?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkRideLiveStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${ride.id}`);
      const data = await res.json();
      if (data.success && data.ride) {
        setRideStatus(data.ride.statut);
        if (data.ride.heure_debut) {
          const start = new Date(data.ride.heure_debut).getTime();
          const now = new Date().getTime();
          const diff = Math.floor((now - start) / 1000);
          if (diff > 0 && data.ride.statut !== 'termine') {
            const mins = Math.floor(diff / 60);
            const secs = diff % 60;
            setElapsedTime(`${mins < 10 ? '0'+mins : mins}:${secs < 10 ? '0'+secs : secs}`);
            setCurrentPrice(Math.ceil((diff / 60) * TARIF_MIN));
          }
        }
      }
    } catch (e) { console.log(e); }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API_URL}/api/messages/${ride.id}`);
      const data = await response.json();
      if (data.success) setMessages(data.messages);
    } catch (e) { console.log(e); }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;
    try {
      await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ride_id: ride.id, sender_email: myEmail, text: inputText })
      });
      setInputText('');
      fetchMessages();
    } catch (e) { console.log(e); }
  };

  const openMap = () => {
    navigate('/map', { state: { rideId: ride.id, depart: ride.lieu_depart, destination: ride.destination, status: rideStatus } });
  };

  const selectRoute = async (choice) => {
    try {
      const res = await fetch(`${API_URL}/api/select-route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: ride.id, choiceInt: choice })
      });
      
      const data = await res.json();
      if (data.success) {
        setSelectedRoute(choice);
        const routeName = choice === 1 ? "Efficace" : "Moyen";
        const autoMessage = `🗺️ J'ai choisi l'itinéraire ${routeName}`;
        
        await fetch(`${API_URL}/api/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ride_id: ride.id, sender_email: myEmail, text: autoMessage })
        });
        
        fetchMessages();
      }
    } catch (e) { console.log("Erreur itinéraire", e); }
  };

  const getStatusLabel = () => {
    switch(rideStatus) {
      case 'en_cours': return 'En cours';
      case 'accepte': return 'Acceptée';
      case 'termine': return 'Terminée';
      default: return 'En attente';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '360px',
      height: '520px',
      background: 'var(--bg-card)',
      borderRadius: '16px',
      border: '1px solid var(--border)',
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      overflow: 'hidden'
    }}>
      {/* Facebook Style Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '12px 16px', 
        background: 'var(--bg)', 
        borderBottom: '1px solid var(--border)' 
      }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--text)', fontWeight: '600', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {ride.lieu_depart.split(',')[0]} ➜ {ride.destination.split(',')[0]}
          </h4>
          <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '600' }}>
            {getStatusLabel()}
          </span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}>
          <X size={18} />
        </button>
      </div>

      {/* Boîte Live Compteur & Actions Intégrée */}
      <div style={{ 
        background: 'var(--bg-card)', 
        padding: '12px', 
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px'
      }}>
        {/* Ligne des compteurs */}
        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-around', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={15} color="var(--text-muted)" />
            <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text)', fontFamily: 'monospace' }}>{elapsedTime}</span>
          </div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--primary)' }}>
            {currentPrice} Ar
          </div>
        </div>

        {/* Boutons d'action réduits */}
        <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'center' }}>
          <button 
            onClick={openMap}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '11px', padding: '6px 12px', 
              background: 'rgba(204, 255, 0, 0.1)', border: '1px solid var(--primary)', 
              color: 'var(--primary)', borderRadius: '8px', cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            <Map size={14} />
            Voir Itinéraire
          </button>
        </div>

        {/* Options de choix d'itinéraire dynamique */}
        {rideStatus === 'accepte' && !selectedRoute && (
          <div style={{ display: 'flex', gap: '6px', width: '100%', justifyContent: 'center', marginTop: '2px' }}>
            <button 
              onClick={() => selectRoute(1)} 
              style={{ flex: 1, fontSize: '11px', padding: '6px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
            >
              <Route size={12} /> Opt. Rapide
            </button>
            <button 
              onClick={() => selectRoute(2)} 
              style={{ flex: 1, fontSize: '11px', padding: '6px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
            >
              <Route size={12} /> Opt. Moyen
            </button>
          </div>
        )}

        {selectedRoute && rideStatus !== 'accepte' && (
          <div style={{ fontSize: '11px', color: 'var(--primary)', fontStyle: 'italic', textAlign: 'center' }}>
            Itinéraire {selectedRoute === 1 ? 'Efficace' : 'Moyen'} choisi
          </div>
        )}
      </div>

      {/* Zone des messages */}
      <div style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg)' }}>
        {messages.map((item, index) => {
          const isMine = item.sender_email === myEmail;
          return (
            <div
              key={index}
              style={{
                alignSelf: isMine ? 'flex-end' : 'flex-start',
                background: isMine ? 'var(--primary)' : 'var(--bg-card)',
                color: isMine ? '#000' : 'var(--text)',
                padding: '8px 12px',
                borderRadius: isMine ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                maxWidth: '75%',
                fontSize: '13px',
                wordBreak: 'break-word',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}
            >
              {item.text}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Saisie de message */}
      {rideStatus !== 'termine' && (
        <div style={{ padding: '10px', display: 'flex', gap: '8px', background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Écrire un message..."
            style={{ flex: 1, background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: '20px', padding: '8px 14px', color: 'var(--text)', fontSize: '13px', outline: 'none' }}
          />
          <button onClick={sendMessage} style={{ background: 'var(--primary)', border: 'none', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Send size={14} color="#000" />
          </button>
        </div>
      )}
    </div>
  );
}