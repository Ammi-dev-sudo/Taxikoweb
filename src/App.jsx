import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';

// Pages
import UserTypePage from './pages/UserTypePage';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import MapPage from './pages/MapPage';
import HistoryPage from './pages/HistoryPage';
import DriverDashboardPage from './pages/DriverDashboardPage';
import DriverChatPage from './pages/DriverChatPage';
import DriverHistoryPage from './pages/DriverHistoryPage';
import DriverAccountPage from './pages/DriverAccountPage';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<UserTypePage />} />
          <Route path="/login/:role" element={<AuthPage />} />
          
          {/* Client Routes */}
          <Route path="/home" element={<HomePage />} />
          <Route path="/chat/:rideId" element={<ChatPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/history" element={<HistoryPage />} />
          
          {/* Driver Routes */}
          <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
          <Route path="/driver/chat/:rideId" element={<DriverChatPage />} />
          <Route path="/driver/history" element={<DriverHistoryPage />} />
          <Route path="/driver/account" element={<DriverAccountPage />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;