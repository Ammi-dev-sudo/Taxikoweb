import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ChevronLeft, Camera, Save, LogOut, Send, 
  User, Car, Loader2, MessageSquare 
} from 'lucide-react';

export default function DriverAccountPage() {
  const navigate = useNavigate();
  const { rideId } = useParams();
  
  // Profil states
  const [driverName, setDriverName] = useState("");
  const [myEmail, setMyEmail] = useState('');
  const [carMarque, setCarMarque] = useState("");
  const [carPlaque, setCarPlaque] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);

  // Chat states (mode course active)
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [rideStatus, setRideStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);

  const API_URL = "http://192.168.1.69:3000";
  const isChatMode = rideId && rideId !== "undefined";

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    const name = localStorage.getItem('userName');
    setMyEmail(email || '');
    setDriverName(name || "Chauffeur");
    if (email) loadVehicleInfo(email);

    if (isChatMode) {
      fetchMessages();
      checkRideStatus();
      const interval = setInterval(() => {
        fetchMessages();
        checkRideStatus();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [rideId]);

  const loadVehicleInfo = async (email) => {
    try {
      const res = await fetch(`${API_URL}/api/vehicle/${email}`);
      const data = await res.json();
      if (data.success && data.vehicle) {
        setCarMarque(data.vehicle.model || "");
        setCarPlaque(data.vehicle.license_plate || "");
        if (data.vehicle.vehicle_photo) {
          setPhoto(`${API_URL}${data.vehicle.vehicle_photo}`);
        }
      }
    } catch (e) { console.log(e); }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const updateCarInfo = async () => {
    if (!carMarque.trim() || !carPlaque.trim()) {
      alert("Fenoy tsara ny marque sy ny plaque.");
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('email', myEmail);
      formData.append('model', carMarque);
      formData.append('plate', carPlaque);

      if (photo && !photo.startsWith('http')) {
        const response = await fetch(photo);
        const blob = await response.blob();
        formData.append('photo', blob, 'vehicle.jpg');
      }

      const res = await fetch(`${API_URL}/api/vehicle`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        alert("Voatahiry tam-pahombiazana ny mombamomba ny fiara!");
        if (data.photoUrl) setPhoto(`${API_URL}${data.photoUrl}`);
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert("Tsy tafa ny fifandraisana amin'ny mpizara.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (confirm("Hivoaka ny kaontinao ve ianao?")) {
      localStorage.clear();
      navigate('/');
    }
  };

  const checkRideStatus = async () => {
    if (!isChatMode) return;
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${rideId}`);
      const data = await res.json();
      if (data.success && data.ride) {
        setRideStatus(data.ride.statut);
        if (data.ride.heure_debut && data.ride.statut !== 'termine') {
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
    if (!isChatMode) return;
    try {
      const res = await fetch(`${API_URL}/api/messages/${rideId}`);
      const data = await res.json();
      if (data.success) setMessages(data.messages);
    } catch (e) { console.log(e); }
  };

  const sendMsg = async () => {
    if (!text.trim() || !isChatMode) return;
    try {
      await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text })
      });
      setText('');
      fetchMessages();
    } catch (e) { console.log(e); }
  };

  // ===== MODE CHAT ACTIF =====
  if (isChatMode) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
        {/* Counter Header */}
        <div style={{
          background: 'var(--bg-card)', padding: '20px', textAlign: 'center',
          borderBottom: '2px solid var(--primary)'
        }}>
          <button 
            onClick={() => navigate(-1)} 
            className="header-back"
            style={{ position: 'absolute', left: '20px', top: '25px' }}
          >
            <ChevronLeft size={24} />
          </button>
          <div className="timer-text">{elapsedTime}</div>
          <div className="price-text">{currentPrice} Ar</div>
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

  // ===== MODE PROFIL =====
  return (
    <div className="page-container">
      {/* Header */}
      <div className="header" style={{ margin: '-20px -20px 20px -20px', width: 'calc(100% + 40px)' }}>
        <button onClick={() => navigate(-1)} className="header-back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Mon Compte</h1>
        <div style={{ width: '40px' }} />
      </div>

      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        {/* Photo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <div style={{
              width: '130px', height: '130px', borderRadius: '50%',
              border: '3px solid var(--primary)', overflow: 'hidden',
              background: 'var(--bg-input)'
            }}>
              {photo ? (
                <img src={photo} alt="Vehicle" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Car size={50} color="#CCFF00" />
                </div>
              )}
            </div>
            <label style={{
              position: 'absolute', bottom: '0', right: '0',
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'var(--primary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', border: '3px solid var(--bg)'
            }}>
              <Camera size={20} color="#000" />
              <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
            </label>
          </div>
          <h2 style={{ color: 'var(--text)', fontSize: '22px', fontWeight: '700', marginTop: '16px' }}>
            {driverName}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{myEmail}</p>
        </div>

        {/* Form */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="input-group">
            <label className="input-label">
              <Car size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Marque ny fiara
            </label>
            <input
              type="text"
              value={carMarque}
              onChange={(e) => setCarMarque(e.target.value)}
              placeholder="Marque..."
              className="input"
            />
          </div>

          <div className="input-group">
            <label className="input-label">
              <User size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Plaque d'immatriculation
            </label>
            <input
              type="text"
              value={carPlaque}
              onChange={(e) => setCarPlaque(e.target.value)}
              placeholder="Plaque..."
              className="input"
            />
          </div>

          <button
            onClick={updateCarInfo}
            disabled={saving}
            className="btn btn-primary btn-full"
            style={{ marginTop: '8px' }}
          >
            {saving ? (
              <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <><Save size={18} /> HOTEHIRIZANA</>
            )}
          </button>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '10px', padding: '16px', background: 'none', border: '1px solid var(--danger)',
            borderRadius: 'var(--radius-sm)', color: 'var(--danger)', cursor: 'pointer',
            fontSize: '15px', fontWeight: '600', transition: 'var(--transition)'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 68, 68, 0.1)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
        >
          <LogOut size={20} />
          Hivoaka (Déconnexion)
        </button>
      </div>
    </div>
  );
}