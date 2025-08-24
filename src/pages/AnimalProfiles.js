import React, { useEffect, useState, useMemo } from 'react';
import { database } from '../firebase';
import { ref, onValue, off } from 'firebase/database';
import { Download, Eye, Calendar, Activity, MapPin, Heart, Thermometer, Battery } from 'lucide-react';
import './AnimalProfiles.css';

function AnimalProfiles() {
  const [animals, setAnimals] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [healthHistory, setHealthHistory] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const animalsRef = ref(database, 'livestock');
    const healthRef = ref(database, 'healthData');
    
    try {
      onValue(animalsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const animalsArray = Object.entries(data).map(([id, animal]) => ({
            id,
            ...animal
          }));
          setAnimals(animalsArray);
        }
        setLoading(false);
      });

      onValue(healthRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setHealthHistory(data);
        }
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }

    return () => {
      off(animalsRef);
      off(healthRef);
    };
  }, []);

  const filteredAnimals = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return animals.filter(animal => 
      animal.name?.toLowerCase().includes(query) ||
      animal.id?.toLowerCase().includes(query) ||
      animal.location?.toLowerCase().includes(query)
    );
  }, [animals, searchQuery]);

  const downloadAnimalData = (animal) => {
    const animalData = {
      ...animal,
      healthHistory: healthHistory[animal.id] || {},
      downloadDate: new Date().toISOString(),
      reportGeneratedBy: 'GrazeGuard Dashboard'
    };

    const dataStr = JSON.stringify(animalData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `animal-profile-${animal.id}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadCSV = (animal) => {
    const healthData = healthHistory[animal.id] || {};
    const timestamps = healthData.timestampHistory || [];
    const temps = healthData.temperatureHistory || [];
    const heartRates = healthData.heartRateHistory || [];
    const batteries = healthData.batteryHistory || [];

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Timestamp,Temperature (°C),Heart Rate (BPM),Battery (%)\n";

    for (let i = 0; i < timestamps.length; i++) {
      const row = [
        timestamps[i] || '',
        temps[i] || '',
        heartRates[i] || '',
        batteries[i] || ''
      ].join(',');
      csvContent += row + '\n';
    }

    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `health-data-${animal.id}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="profiles-loading">Loading animal profiles...</div>;
  if (error) return <div className="profiles-error">Error: {error}</div>;

  return (
    <div className="profiles-page">
      <h1>Animal Profiles</h1>
      
      <div className="profiles-search">
        <input
          type="text"
          placeholder="Search animals by name, ID, or location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="profiles-container">
        <div className="animals-list">
          <h2>All Animals ({filteredAnimals.length})</h2>
          <div className="animals-grid">
            {filteredAnimals.map(animal => (
              <div 
                key={animal.id} 
                className={`animal-card ${selectedAnimal?.id === animal.id ? 'selected' : ''}`}
                onClick={() => setSelectedAnimal(animal)}
              >
                <img
                  src={animal.photoUrl || 'https://via.placeholder.com/200x150?text=No+Image'}
                  alt={animal.name || animal.id}
                  className="animal-thumbnail"
                />
                <div className="animal-info">
                  <h3>{animal.name || 'Unnamed Animal'}</h3>
                  <p><strong>ID:</strong> {animal.id}</p>
                  <p><strong>Status:</strong> <span className={`status-${animal.status || 'healthy'}`}>{animal.status || 'healthy'}</span></p>
                  <p><strong>Location:</strong> {animal.location || 'Unknown'}</p>
                </div>
                <div className="animal-actions">
                  <button 
                    className="action-btn view-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAnimal(animal);
                    }}
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    className="action-btn download-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadAnimalData(animal);
                    }}
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedAnimal && (
          <div className="animal-profile">
            <div className="profile-header">
              <h2>{selectedAnimal.name || selectedAnimal.id}</h2>
              <div className="profile-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => downloadAnimalData(selectedAnimal)}
                >
                  <Download size={16} />
                  Download Profile
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => downloadCSV(selectedAnimal)}
                >
                  <Download size={16} />
                  Download Health Data
                </button>
              </div>
            </div>

            <div className="profile-content">
              <div className="profile-section">
                <h3>Basic Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Animal ID:</label>
                    <span>{selectedAnimal.id}</span>
                  </div>
                  <div className="info-item">
                    <label>Name:</label>
                    <span>{selectedAnimal.name || 'Not specified'}</span>
                  </div>
                  <div className="info-item">
                    <label>Status:</label>
                    <span className={`status-${selectedAnimal.status || 'healthy'}`}>
                      {selectedAnimal.status || 'healthy'}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Location:</label>
                    <span>{selectedAnimal.location || 'Unknown'}</span>
                  </div>
                  <div className="info-item">
                    <label>Last Updated:</label>
                    <span>
                      {selectedAnimal.lastUpdated 
                        ? new Date(selectedAnimal.lastUpdated).toLocaleString()
                        : 'Unknown'
                      }
                    </span>
                  </div>
                </div>
              </div>

              <div className="profile-section">
                <h3>Current Health Metrics</h3>
                <div className="metrics-grid">
                  <div className="metric-card">
                    <Thermometer className="metric-icon" />
                    <div className="metric-content">
                      <label>Temperature</label>
                      <span className="metric-value">
                        {selectedAnimal.temperature ? `${selectedAnimal.temperature}°C` : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="metric-card">
                    <Heart className="metric-icon" />
                    <div className="metric-content">
                      <label>Heart Rate</label>
                      <span className="metric-value">
                        {selectedAnimal.heartRate ? `${selectedAnimal.heartRate} BPM` : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="metric-card">
                    <Battery className="metric-icon" />
                    <div className="metric-content">
                      <label>Battery</label>
                      <span className={`metric-value ${selectedAnimal.battery < 20 ? 'low-battery' : ''}`}>
                        {selectedAnimal.battery ? `${selectedAnimal.battery}%` : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="profile-section">
                <h3>Health History</h3>
                {healthHistory[selectedAnimal.id] ? (
                  <div className="health-history">
                    <div className="history-summary">
                      <p><strong>Data Points:</strong> {healthHistory[selectedAnimal.id].timestampHistory?.length || 0}</p>
                      <p><strong>Date Range:</strong> {
                        healthHistory[selectedAnimal.id].timestampHistory?.length > 0 
                          ? `${new Date(healthHistory[selectedAnimal.id].timestampHistory[0]).toLocaleDateString()} - ${new Date(healthHistory[selectedAnimal.id].timestampHistory[healthHistory[selectedAnimal.id].timestampHistory.length - 1]).toLocaleDateString()}`
                          : 'No data available'
                      }</p>
                    </div>
                    <div className="history-chart">
                      <p className="chart-placeholder">
                        📊 Health trend charts would be displayed here
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="no-data">No health history data available for this animal.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AnimalProfiles;
