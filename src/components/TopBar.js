import React from 'react';
import './TopBar.css';
import { Bell, User } from 'lucide-react';

function TopBar({ title = 'Grazre guard' }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <h1>{title}</h1>
      </div>
      <div className="topbar-right">
        <div className="topbar-icon">
          <Bell size={20} />
        </div>
        <div className="topbar-icon">
          <User size={20} />
        </div>
      </div>
    </div>
  );
}

export default TopBar;
