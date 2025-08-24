import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  MapPin,
  Bell,
  BarChart2,
  Home,
  User,
  Sun,
  Moon,
  Menu,
  LogOut,
  MessageSquare,
  FileText,
  Brain,
} from 'lucide-react';
import './sidebar.css';

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleSidebar = () => setCollapsed(!collapsed);
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode', !darkMode);
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <button className="toggle-btn" onClick={toggleSidebar}>
          <Menu />
        </button>
        {!collapsed && <h2 className="sidebar-title">🐄 GrazeGuard</h2>}
      </div>

      <nav className="nav-menu" role="navigation" aria-label="Primary">
        <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Home className="nav-icon" />
          {!collapsed && <span>Overview</span>}
        </NavLink>
        <NavLink to="/location" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <MapPin className="nav-icon" />
          {!collapsed && <span>Location</span>}
        </NavLink>
        <NavLink to="/health" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <BarChart2 className="nav-icon" />
          {!collapsed && <span>Health</span>}
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <MessageSquare className="nav-icon" />
          {!collapsed && <span>Notifications</span>}
        </NavLink>
        <NavLink to="/profiles" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FileText className="nav-icon" />
          {!collapsed && <span>Animal Profiles</span>}
        </NavLink>
        <NavLink to="/ai-predictions" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Brain className="nav-icon" />
          {!collapsed && <span>AI Predictions</span>}
        </NavLink>
        <NavLink to="/alerts" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Bell className="nav-icon" />
          {!collapsed && <span>Alerts</span>}
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item" onClick={toggleTheme} aria-pressed={darkMode}>
          {darkMode ? <Sun className="nav-icon" /> : <Moon className="nav-icon" />}
          {!collapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        <div className="nav-item logout">
          <User className="nav-icon" />
          {!collapsed && <span>Profile</span>}
        </div>

        <div className="nav-item logout">
          <LogOut className="nav-icon" />
          {!collapsed && <span>Logout</span>}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
