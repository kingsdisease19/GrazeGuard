import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Location from './pages/Location';
import Health from './pages/Health';
import Alerts from './pages/Alerts';
import Notifications from './pages/Notifications';
import AnimalProfiles from './pages/AnimalProfiles';
import AIHealthPredictions from './pages/AIHealthPredictions';
import NotFound from './pages/NotFound'; // New component
import './App.css';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-theme', !darkMode);
  };

  return (
    <Router>
      <div className={`app-layout ${darkMode ? 'dark' : 'light'}`}>
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={toggleSidebar}
          darkMode={darkMode}
        />
        <div className={`main-content ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <TopBar 
            title="GrazeGuard Dashboard" 
            onMenuToggle={toggleSidebar}
            onThemeToggle={toggleTheme}
            darkMode={darkMode}
          />
          <div className="content-wrapper">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<Overview />} />
              <Route path="/location" element={<Location />} />
              <Route path="/health" element={<Health />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profiles" element={<AnimalProfiles />} />
              <Route path="/ai-predictions" element={<AIHealthPredictions />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;