import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Map, Send, Play, Square, Navigation, MapPin } from 'lucide-react';

export default function DriverChatPage() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [myEmail, setMyEmail] = useState('');
  const [rideStatus, setRideStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [rideInfo, setRideInfo] = useState({ depart: '', destination: '', choix_itineraire: null });
  const messagesEndRef = useRef(null);

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    const email = localStorage.getItem('userEmail') || 'chauffeur@taxi-ko.mg';
    setMyEmail(email);
    
    if (rideId && rideId !== "undefined") {
      fetchMessages();
      checkStatus();
      fetchRideInfo();
      const interval = setInterval(() => {
        fetchMessages();
        checkStatus();
      }, 3000);
      return () => clearInterval(interval);
    } else {
      alert("Aucun ID de course fourni !");
    }
  }, [rideId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchRideInfo = async () => {
    const numericId = parseInt(rideId, 10);
    if (!numericId || isNaN(numericId)) return;
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${numericId}`);
      const data = await res.json();
      if (data.success && data.ride) {
        setRideInfo({
          depart: data.ride.lieu_depart || '',
          destination: data.ride.destination || '',
          choix_itineraire: data.ride.choix_itineraire
        });
      }
    } catch (e) { console.log(e); }
  };

  const checkStatus = async () => {
    const numericId = parseInt(rideId, 10);
    if (!numericId || isNaN(numericId)) return;
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${numericId}`);
      const data = await res.json();
      if (data.success && data.ride) {
        setRideStatus(data.ride.statut);
        if (data.ride.heure_debut && data.ride.statut === 'en_cours') {
          const start = new Date(data.ride.heure_debut).getTime();
          const diff = Math.floor((new Date().getTime() - start) / 1000);
          const mins = Math.floor(diff / 60);
          const secs = diff % 60;
          setElapsedTime(`${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs}`);
          setCurrentPrice(Math.ceil((diff / 60) * 200));
        }
      }
    } catch (e) { console.log(e); }
  };

  const fetchMessages = async () => {
    const numericId = parseInt(rideId, 10);
    if (!numericId || isNaN(numericId)) return;
    try {
      const res = await fetch(`${API_URL}/api/messages/${numericId}`);
      const data = await res.json();
      if (data.success) setMessages(data.messages);
    } catch (e) { console.log(e); }
  };

  const openMap = () => {
    if (!rideInfo.depart || !rideInfo.destination) {
      alert("Itinéraire non disponible");
      return;
    }
    navigate('/map', { state: {
      rideId,
      depart: rideInfo.depart,
      destination: rideInfo.destination,
      status: rideStatus,
      choix_itineraire: rideInfo.choix_itineraire
    }});
  };

  const handleAction = async (action) => {
    const numericRideId = parseInt(rideId, 10);
    if (!numericRideId || isNaN(numericRideId)) {
      alert(`ID invalide: ${rideId}`);
      return;
    }
    const endpoint = action === 'en_cours' ? '/api/start-ride' : '/api/update-ride-status';
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: numericRideId, newStatus: action })
      });
      const data = await res.json();
      if (data.success) {
        setRideStatus(action);
        if (action === 'termine') {
          alert("Course terminée !");
          navigate("/driver/dashboard");
        }
      } else {
        alert(data.error || "Échec");
      }
    } catch (e) { alert(e.message); }
  };

  const sendMsg = async () => {
    const numericId = parseInt(rideId, 10);
    if (!text.trim() || !numericId || isNaN(numericId)) return;
    try {
      await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ride_id: numericId, sender_email: myEmail, text })
      });
      setText('');
      fetchMessages();
    } catch (e) { console.log(e); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div className="header">
        <button onClick={() => navigate(-1)} className="header-back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Course #{rideId}</h1>
        <div style={{ width: '40px' }} />
      </div>

      {/* Control Panel */}
      <div className="counter-box" style={{ margin: '16px', marginBottom: '0', borderBottom: '2px solid var(--primary)' }}>
        <div className="timer-text">{elapsedTime}</div>
        <div className="price-text">{currentPrice} Ar</div>
        
        <button 
          onClick={openMap}
          className="btn btn-primary btn-sm"
          style={{ marginTop: '12px' }}
        >
          <Map size={18} />
          Voir Itinéraire
        </button>

        {rideInfo.depart && rideInfo.destination && (
          <div style={{ marginTop: '12px', padding: '10px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
            <p style={{ color: 'var(--text)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
              <MapPin size={14} color="#CCFF00" />
              {rideInfo.depart}
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <MapPin size={14} color="#FF4444" />
              {rideInfo.destination}
            </p>
            {rideInfo.choix_itineraire && (
              <p style={{ color: 'var(--primary)', fontSize: '12px', marginTop: '4px', fontStyle: 'italic' }}>
                Choix: {rideInfo.choix_itineraire === 1 ? 'Efficace' : 'Moyen'}
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ marginTop: '16px', width: '100%' }}>
          {(!rideStatus || rideStatus === 'accepte') && (
            <button 
              onClick={() => handleAction('en_cours')}
              className="btn btn-primary btn-full"
            >
              <Play size={18} />
              DÉMARRER LA COURSE
            </button>
          )}
          {rideStatus === 'en_cours' && (
            <button 
              onClick={() => handleAction('termine')}
              className="btn btn-danger btn-full"
            >
              <Square size={18} />
              TERMINER (STOP)
            </button>
          )}
          {rideStatus === 'termine' && (
            <div className="badge badge-success" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
              <Check size={16} style={{ marginRight: '8px' }} />
              COURSE TERMINÉE
            </div>
          )}
        </div>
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
      <div className="chat-input-area">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMsg()}
          placeholder="Hafatra..."
          className="chat-input"
        />
        <button onClick={sendMsg} className="send-btn">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}