import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Mail, Lock, User, Phone, Loader2 } from 'lucide-react';

export default function AuthPage() {
  const { role } = useParams();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      alert('Champs requis');
      return;
    }
    setLoading(true);
    
    const API_URL = "http://192.168.1.69:3000";
    const endpoint = isLogin ? "/api/login" : "/api/register";
    
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLogin 
            ? { email: formData.email, password: formData.password, role } 
            : { nom: formData.fullName, email: formData.email, phone: formData.phone, password: formData.password, role }
        ),
      });
      
      const result = await response.json();
      if (result.success) {
        localStorage.setItem('userEmail', formData.email);
        localStorage.setItem('userRole', role);
        if (result.nom) localStorage.setItem('userName', result.nom);
        navigate(role === "client" ? "/home" : "/driver/dashboard");
      } else {
        alert(result.message || "Échec");
      }
    } catch (error) {
      alert("Serveur Node.js injoignable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--bg)',
      overflowX: 'hidden'
    }}>
      
      {/* CÔTÉ GAUCHE : GRANDE VITRINE VISUELLE ET LOGO BRANDING (Masqué sur mobile/tablette) */}
      <div style={{
        flex: '1.2',
        background: '#000000',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
        boxShadow: 'inset -10px 0 40px rgba(0,0,0,0.8)'
      }} className="auth-visual-side">
        
        {/* Style CSS injecté pour gérer la réactivité (Masquer la colonne gauche si l'écran < 900px) */}
        <style>{`
          @media (max-width: 900px) {
            .auth-visual-side { display: none !important; }
          }
        `}</style>

        {/* Image de fond texturée (Style Taxi urbain haut de gamme) */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.75), rgba(0, 0, 0, 0.9)), url("https://images.unsplash.com/photo-1549491763-718fa67cb2a5?q=80&w=1200&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.85,
          zIndex: 0
        }} />

        {/* Effet lumineux d'arrière-plan derrière le logo */}
        <div style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(204, 255, 0, 0.15) 0%, transparent 70%)',
          zIndex: 1
        }} />

        {/* Contenu textuel et Logo officiel */}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '500px' }}>
          <div style={{
            width: '180px',
            height: '180px',
            margin: '0 auto 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img 
              src={new URL('../assets/Logo_taxiko.png', import.meta.url).href}
              alt="TaxiKo Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.5))'
              }} 
            />
          </div>

          <h2 style={{
            fontSize: '36px',
            fontWeight: '800',
            color: '#ffffff',
            lineHeight: '1.2',
            marginBottom: '16px',
            fontFamily: 'Poppins, sans-serif'
          }}>
            Votre ville, <span style={{ color: 'var(--primary)' }}>votre trajet.</span>
          </h2>
          
          <p style={{
            fontSize: '16px',
            color: '#94a3b8',
            lineHeight: '1.6',
            margin: '0 auto',
            fontWeight: '400'
          }}>
            Rejoignez la communauté de transport en ligne la plus rapide et fiable de Madagascar. Connectez-vous pour commander une course ou accepter des passagers en temps réel.
          </p>
        </div>

        {/* Footer discret côté visuel */}
        <div style={{
          position: 'absolute',
          bottom: '32px',
          color: 'rgba(255, 255, 255, 0.3)',
          fontSize: '12px',
          letterSpacing: '0.5px',
          zIndex: 2
        }}>
          © 2035 TaxiKo Madagascar • Transport intelligent
        </div>
      </div>

      {/* CÔTÉ DROIT : FORMULAIRE DE CONNEXION / INSCRIPTION */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--bg)',
        zIndex: 2
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          padding: '32px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
        }}>
          {/* Back Action */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
            <button 
              onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '8px', marginRight: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronLeft size={24} />
            </button>
            
            {/* Petit badge de rôle à côté du bouton retour */}
            <div style={{
              display: 'inline-block',
              padding: '6px 14px',
              background: 'rgba(204, 255, 0, 0.1)',
              border: '1px solid var(--primary)',
              borderRadius: '20px',
              color: 'var(--primary)',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              {role} Mode
            </div>
          </div>

          <h1 style={{ fontSize: '26px', fontWeight: '700', color: 'var(--text)', marginBottom: '24px' }}>
            {isLogin ? "Connexion" : "Créer un compte"}
          </h1>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="input-group">
                <label className="input-label">Nom complet</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dark)' }} />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    className="input"
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dark)' }} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  className="input"
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>

            {!isLogin && (
              <div className="input-group">
                <label className="input-label">Téléphone</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dark)' }} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+261..."
                    className="input"
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dark)' }} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input"
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-full"
              style={{ marginTop: '8px', height: '50px' }}
            >
              {loading ? (
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                isLogin ? "Se connecter" : "S'inscrire"
              )}
            </button>
          </form>

          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              width: '100%',
              marginTop: '20px',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '14px',
              padding: '10px'
            }}
          >
            {isLogin
              ? "Nouveau ici ? Créez un compte"
              : "Déjà inscrit ? Connectez-vous"}
          </button>
        </div>
      </div>

    </div>
  );
}