import React, { useEffect, useState } from 'react';
import { database } from '../firebase'; // Import your Firebase configuration
import { ref, onValue, off } from 'firebase/database';
import './Overview.css';

function Overview() {
  const [animals, setAnimals] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const animalsRef = ref(database, 'livestock');
    
    const fetchData = () => {
      try {
        onValue(animalsRef, (snapshot) => {
          const data = snapshot.val();
          
          if (data) {
            // Convert Firebase object to array
            const animalsArray = Object.keys(data).map(key => ({
              id: key,
              ...data[key]
            }));
            setAnimals(animalsArray);
          }
          setLoading(false);
        }, (error) => {
          setError(error.message);
          setLoading(false);
          console.error('Error fetching livestock data:', error);
        });
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error setting up Firebase listener:', err);
      }
    };

    fetchData();

    // Clean up the listener on component unmount
    return () => {
      off(animalsRef);
    };
  }, []);

  const filteredAnimals = animals.filter((a) => {
    const matchesSearch =
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.id?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || a.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="overview-page">
      <h1>Livestock Overview</h1>

      {/* 🔍 Search & Filter */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-message">Loading livestock data...</div>
      ) : error ? (
        <div className="error-message">Error: {error}</div>
      ) : (
        <div className="animal-grid">
          {filteredAnimals.length === 0 ? (
            <p>No animals found matching your criteria.</p>
          ) : (
            filteredAnimals.map((a) => (
              <div key={a.id} className={`animal-card ${a.status || 'healthy'}`}>
                {/* 🖼 Profile Image with Fallback */}
                <img
                  src={a.photoUrl || 'https://via.placeholder.com/300x160?text=No+Image'}
                  alt={`${a.name}'s profile`}
                  className="animal-photo"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x160?text=No+Image';
                  }}
                />
                <h3>{a.name || 'Unnamed Animal'}</h3>
                <p><strong>ID:</strong> {a.id}</p>
                                 <p>
                   <span style={{ color: '#ef4444', fontSize: '1.1em' }}>🌡</span>
                   <strong>Temp:</strong> {a.temperature ? `${a.temperature}°C` : 'N/A'}
                 </p>
                 <p>
                   <span style={{ color: '#dc2626', fontSize: '1.1em' }}>❤️</span>
                   <strong>Heart Rate:</strong> {a.heartRate ? `${a.heartRate} BPM` : 'N/A'}
                 </p>
                 <p>
                   <span style={{ color: '#3b82f6', fontSize: '1.1em' }}>📍</span>
                   <strong>Location:</strong> {a.location || 'Unknown'}
                 </p>
                 {a.battery && (
                   <p>
                     <span style={{ color: a.battery < 20 ? '#ef4444' : a.battery < 50 ? '#f59e0b' : '#10b981', fontSize: '1.1em' }}>
                       🔋
                     </span>
                     <strong>Battery:</strong> {a.battery}%
                   </p>
                 )}
                <p className="status-label">{(a.status || 'healthy').toUpperCase()}</p>
                {a.lastUpdated && (
                  <p className="timestamp">
                    Last updated: {new Date(a.lastUpdated).toLocaleString()}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Overview;