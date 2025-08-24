import React, { useEffect, useState } from 'react';
import { database } from '../firebase'; // Import your Firebase configuration
import { ref, onValue, off } from 'firebase/database';
import './Alerts.css';

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const animalsRef = ref(database, 'livestock');
    
    const handleData = (snapshot) => {
      try {
        const data = snapshot.val();
        const currentAlerts = [];

        if (data) {
          // Convert Firebase object to array
          const animals = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          }));
          
          animals.forEach((animal) => {
            const messages = [];

            // Check temperature alerts
            if (animal.temperature > 39) {
              messages.push("⚠️ High Temperature");
            } else if (animal.temperature < 37) {
              messages.push("⚠️ Low Temperature");
            }

            // Check heart rate alerts
            if (animal.heartRate > 100) {
              messages.push("⚠️ High Heart Rate");
            } else if (animal.heartRate < 60) {
              messages.push("⚠️ Low Heart Rate");
            }

            // Check battery alerts
            if (animal.battery < 20) {
              messages.push("🔋 Low Battery");
            }

            // Check status alerts
            if (animal.status === 'critical') {
              messages.push("🚨 Critical Status");
            }

            if (messages.length > 0) {
              currentAlerts.push({
                id: animal.id,
                name: animal.name || `Animal ${animal.id}`,
                status: animal.status || 'warning',
                battery: animal.battery || 'N/A',
                messages,
                timestamp: animal.lastUpdated || Date.now()
              });
            }
          });
        }

        // Sort alerts by severity (critical first) and then by timestamp
        currentAlerts.sort((a, b) => {
          if (a.status === 'critical' && b.status !== 'critical') return -1;
          if (a.status !== 'critical' && b.status === 'critical') return 1;
          return b.timestamp - a.timestamp; // Newest first
        });

        setAlerts(currentAlerts);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error processing alert data:', err);
      }
    };

    const handleError = (error) => {
      setError(error.message);
      setLoading(false);
      console.error('Error fetching livestock data:', error);
    };

    // Set up Firebase listener
    onValue(animalsRef, handleData, handleError);

    // Clean up the listener on component unmount
    return () => {
      off(animalsRef);
    };
  }, []);

  return (
    <div className="alerts-page">
      <h2>🚨 Active Health Alerts</h2>

      {loading ? (
        <div className="loading-message">Loading alert data...</div>
      ) : error ? (
        <div className="error-message">Error: {error}</div>
      ) : alerts.length === 0 ? (
        <p className="no-alerts">✅ All livestock are within safe ranges.</p>
      ) : (
        <div className="alert-grid">
          {alerts.map((alert) => (
            <div key={alert.id} className={`alert-card ${alert.status}`}>
              <div className="alert-header">
                <h3>{alert.name} ({alert.id})</h3>
                <span className="alert-time">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className={`battery ${alert.battery < 20 ? 'low-battery' : ''}`}>
                🔋 Battery: {alert.battery}%
              </p>
              <ul>
                {alert.messages.map((msg, index) => (
                  <li key={index}>{msg}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alerts;