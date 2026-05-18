import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Car } from 'lucide-react';
export default function UserTypePage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: '20px'
    }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{
          width: '150px',
          height: '150px',
          margin: '0 auto 20px',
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
              objectFit: 'contain'
            }} 
          />
        </div>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: 'var(--text)',
          marginBottom: '8px'
        }}>Bienvenue sur TaxiKo</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Choisissez votre mode d'utilisation
        </p>
      </div>

      {/* Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        width: '100%',
        maxWidth: '600px'
      }}>
        {/* Mode Client */}
        <button
          onClick={() => navigate('/login/client')}
          style={{
            background: 'var(--bg-card)',
            border: '2px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '40px 30px',
            cursor: 'pointer',
            transition: 'var(--transition)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--primary)';
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(204, 255, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: 'rgba(204, 255, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User size={32} color="#CCFF00" />
          </div>
          <div>
            <h3 style={{ color: 'var(--text)', fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              Je suis un Passager
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Réservez un taxi rapidement
            </p>
          </div>
        </button>

        {/* Mode Chauffeur */}
        <button
          onClick={() => navigate('/login/chauffeur')}
          style={{
            background: 'var(--bg-card)',
            border: '2px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '40px 30px',
            cursor: 'pointer',
            transition: 'var(--transition)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--primary)';
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(204, 255, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: 'rgba(204, 255, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Car size={32} color="#CCFF00" />
          </div>
          <div>
            <h3 style={{ color: 'var(--text)', fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              Je suis un Chauffeur
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Acceptez des courses
            </p>
          </div>
        </button>
      </div>

      <p style={{ marginTop: '40px', color: 'var(--text-dark)', fontSize: '13px' }}>
        © 2035 TaxiKo - Votre taxi en ligne
      </p>
    </div>
  );
}