import React, { useEffect, useState, useMemo } from 'react';
import { database } from '../firebase';
import { ref, onValue, off } from 'firebase/database';
import './Notifications.css';

function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');

  useEffect(() => {
    const notifRef = ref(database, 'notifications');
    try {
      onValue(
        notifRef,
        (snapshot) => {
          const data = snapshot.val();
          const list = data
            ? Object.entries(data)
                .map(([id, v]) => ({ id, ...(v || {}) }))
                .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
            : [];
          setItems(list);
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
    return () => off(notifRef);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((n) => {
      const matchesType = type === 'all' || (n.type || 'info') === type;
      const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();
      const matchesQuery = q === '' || text.includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, query, type]);

  return (
    <div className="notifications-page">
      <h1>Notifications</h1>

      <div className="notif-filters">
        <input
          type="text"
          placeholder="Search notifications..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {loading ? (
        <div className="notif-state notif-loading">Loading notifications…</div>
      ) : error ? (
        <div className="notif-state notif-error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="notif-state notif-empty">No notifications found.</div>
      ) : (
        <ul className="notif-list">
          {filtered.map((n) => (
            <li key={n.id} className={`notif-item ${n.type || 'info'}`} tabIndex={0}>
              <div className="notif-head">
                <span className="notif-badge">{(n.type || 'info').toUpperCase()}</span>
                <span className="notif-time">
                  {n.timestamp ? new Date(n.timestamp).toLocaleString() : ''}
                </span>
              </div>
              {n.title && <h3 className="notif-title">{n.title}</h3>}
              {n.message && <p className="notif-message">{n.message}</p>}
              {n.meta && (
                <div className="notif-meta">{typeof n.meta === 'string' ? n.meta : JSON.stringify(n.meta)}</div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Notifications;
