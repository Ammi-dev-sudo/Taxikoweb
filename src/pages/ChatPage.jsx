import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Map, Send, Route } from 'lucide-react';

export default function ChatPage() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { depart, destination } = location.state || {};
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [myEmail, setMyEmail] = useState('');
  const [rideStatus, setRideStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const messagesEndRef = useRef(null);

  const API_URL = "http://192.168.1.69:3000";
  const TARIF_MIN = 200;

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    setMyEmail(email);
    
    fetchMessages();
    checkRideLiveStatus();
    
    const interval = setInterval(() => {
      fetchMessages();
      checkRideLiveStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [rideId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkRideLiveStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${rideId}`);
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
    if (!rideId) return;
    try {
      const response = await fetch(`${API_URL}/api/messages/${rideId}`);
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
        body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text: inputText })
      });
      setInputText('');
      fetchMessages();
    } catch (e) { console.log(e); }
  };

  const openMap = () => {
    navigate('/map', { state: { rideId, depart, destination, status: rideStatus } });
  };

  const selectRoute = async (choice) => {
    try {
      const res = await fetch(`${API_URL}/api/select-route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: rideId, choiceInt: choice })
      });
      
      const data = await res.json();
      if (data.success) {
        setSelectedRoute(choice);
        const routeName = choice === 1 ? "Efficace" : "Moyen";
        const autoMessage = `🗺️ J'ai choisi l'itinéraire ${routeName}`;
        
        await fetch(`${API_URL}/api/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text: autoMessage })
        });
        
        fetchMessages();
        alert(`✅ Itinéraire ${routeName} choisi`);
      }
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const getStatusLabel = () => {
    switch(rideStatus) {
      case 'en_cours': return 'Course en cours';
      case 'accepte': return 'Course acceptée';
      case 'termine': return 'Course terminée';
      default: return 'En attente';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div className="header">
        <button onClick={() => navigate(-1)} className="header-back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Trajet Taxi-Ko</h1>
        <div style={{ width: '40px' }} />
      </div>

      {/* Counter Box */}
      <div className="counter-box" style={{ margin: '16px', marginBottom: '0' }}>
        <div className="timer-text">{elapsedTime}</div>
        <div className="price-text">{currentPrice} Ar</div>
        <span className="badge badge-primary" style={{ marginTop: '8px' }}>
          {getStatusLabel()}
        </span>
        
        <button 
          onClick={openMap}
          className="btn btn-primary btn-sm"
          style={{ marginTop: '16px' }}
        >
          <Map size={18} />
          Voir Itinéraire
        </button>
        
        {rideStatus === 'accepte' && (
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'center' }}>
            <button
              onClick={() => selectRoute(1)}
              className="btn btn-sm"
              style={{
                background: selectedRoute === 1 ? 'var(--primary)' : 'var(--bg-hover)',
                color: selectedRoute === 1 ? '#000' : 'var(--text)',
                border: `2px solid ${selectedRoute === 1 ? 'var(--primary)' : 'var(--border)'}`
              }}
            >
              <Route size={16} />
              Option Efficace
            </button>
            <button
              onClick={() => selectRoute(2)}
              className="btn btn-sm"
              style={{
                background: selectedRoute === 2 ? 'var(--primary)' : 'var(--bg-hover)',
                color: selectedRoute === 2 ? '#000' : 'var(--text)',
                border: `2px solid ${selectedRoute === 2 ? 'var(--primary)' : 'var(--border)'}`
              }}
            >
              <Route size={16} />
              Option Moyen
            </button>
          </div>
        )}
        
        {selectedRoute && rideStatus !== 'accepte' && (
          <p style={{ color: 'var(--primary)', fontSize: '13px', marginTop: '10px', fontStyle: 'italic' }}>
            Itinéraire {selectedRoute === 1 ? 'Efficace' : 'Moyen'} choisi
          </p>
        )}
      </div>

      {/* Messages */}
      <div className="messages-list" style={{ flex: 1, padding: '16px' }}>
        {messages.map((item, index) => (
          <div
            key={index}
            className={`message-bubble ${item.sender_email === myEmail ? 'message-mine' : 'message-other'}`}
          >
            {item.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {rideStatus !== 'termine' && (
        <div className="chat-input-area">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Message..."
            className="chat-input"
          />
          <button onClick={sendMessage} className="send-btn">
            <Send size={20} />
          </button>
        </div>
      )}
    </div>
  );
}