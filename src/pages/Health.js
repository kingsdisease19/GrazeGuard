import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip
} from 'chart.js';
import { database } from '../firebase'; // Import your Firebase configuration
import { ref, onValue, off } from 'firebase/database';
import { useNavigate } from 'react-router-dom';
import './Health.css';

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Legend, Tooltip);

function Health() {
  const [historyData, setHistoryData] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const healthRef = ref(database, 'healthData');
    
    const handleData = (snapshot) => {
      try {
        const data = snapshot.val();
        
        if (data) {
          // Transform Firebase data into our format
          const transformedData = {};
          
          Object.keys(data).forEach(animalId => {
            const animalData = data[animalId];
            transformedData[animalId] = {
              temperature: animalData.temperatureHistory || [],
              heartRate: animalData.heartRateHistory || [],
              battery: animalData.batteryHistory || [],
              timestamps: animalData.timestampHistory || []
            };
          });
          
          setHistoryData(transformedData);
          checkForAbnormalReadings(transformedData);
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error processing health data:', err);
      }
    };

    const handleError = (error) => {
      setError(error.message);
      setLoading(false);
      console.error('Error fetching health data:', error);
    };

    // Set up Firebase listener
    onValue(healthRef, handleData, handleError);

    // Clean up the listener on component unmount
    return () => {
      off(healthRef);
    };
  }, []);

  const checkForAbnormalReadings = (data) => {
    const newAlerts = [];
    
    Object.entries(data).forEach(([animalId, stats]) => {
      const temps = stats.temperature || [];
      const hearts = stats.heartRate || [];
      const timestamps = stats.timestamps || [];

      // Check last 3 readings for abnormalities
      const recentTemps = temps.slice(-3);
      const recentHearts = hearts.slice(-3);
      const recentTimestamps = timestamps.slice(-3);

      recentTemps.forEach((temp, index) => {
        if (temp > 39.5 || temp < 37.5) { // Abnormal temperature range for livestock
          newAlerts.push({
            animalId,
            type: 'temperature',
            value: temp,
            timestamp: recentTimestamps[index] || new Date().toLocaleString(),
            severity: temp > 40 || temp < 37 ? 'high' : 'medium'
          });
        }
      });

      recentHearts.forEach((hr, index) => {
        if (hr > 100 || hr < 60) { // Abnormal heart rate range
          newAlerts.push({
            animalId,
            type: 'heart rate',
            value: hr,
            timestamp: recentTimestamps[index] || new Date().toLocaleString(),
            severity: hr > 110 || hr < 50 ? 'high' : 'medium'
          });
        }
      });
    });

    // Sort alerts by severity (high first) and timestamp (newest first)
    const sortedAlerts = [...newAlerts, ...alerts]
      .sort((a, b) => {
        if (a.severity === 'high' && b.severity !== 'high') return -1;
        if (a.severity !== 'high' && b.severity === 'high') return 1;
        return new Date(b.timestamp) - new Date(a.timestamp);
      })
      .slice(0, 10); // Keep last 10 alerts

    setAlerts(sortedAlerts);
  };

  const handleViewLocation = (animalId) => {
    navigate('/location', { state: { selectedAnimal: animalId } });
  };

  const getAlertColor = (severity) => {
    return severity === 'high' ? 'red' : 'orange';
  };

  if (loading) return <div className="loading-message">Loading health data...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  return (
    <div className="health-page">
      <h2>📈 Health Trends</h2>
      
      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="health-alerts">
          <h3>⚠️ Health Alerts</h3>
          <div className="alert-scroll">
            {alerts.map((alert, index) => (
              <div 
                key={index} 
                className="alert-item" 
                style={{ borderLeft: `4px solid ${getAlertColor(alert.severity)}` }}
                onClick={() => setSelectedAnimal(alert.animalId)}
              >
                <strong>{alert.animalId}</strong> - Abnormal {alert.type}: {alert.value}
                <span className="alert-time">{alert.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="chart-grid">
        {Object.entries(historyData).map(([animalId, stats]) => {
          const labels = stats.timestamps || [];
          const tempData = stats.temperature || [];
          const heartData = stats.heartRate || [];
          const batteryData = stats.battery || [];

          return (
            <div 
              key={animalId} 
              className={`chart-card ${selectedAnimal === animalId ? 'highlighted' : ''}`}
            >
              <div className="chart-header">
                <h3>{animalId}</h3>
                <button 
                  onClick={() => handleViewLocation(animalId)}
                  className="location-button"
                >
                  🗺️ View Location
                </button>
              </div>
              
              <Line
                data={{
                  labels,
                  datasets: [
                    {
                      label: '🌡 Temperature (°C)',
                      data: tempData,
                      borderColor: 'orange',
                      backgroundColor: 'rgba(255,165,0,0.2)',
                      tension: 0.3,
                      yAxisID: 'y'
                    },
                    {
                      label: '❤️ Heart Rate (bpm)',
                      data: heartData,
                      borderColor: 'red',
                      backgroundColor: 'rgba(255,0,0,0.2)',
                      tension: 0.3,
                      yAxisID: 'y'
                    },
                    {
                      label: '🔋 Battery (%)',
                      data: batteryData,
                      borderColor: 'blue',
                      backgroundColor: 'rgba(0,0,255,0.2)',
                      tension: 0.3,
                      yAxisID: 'y1',
                      hidden: batteryData.length === 0
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { 
                      position: 'top',
                      onClick: (e, legendItem, legend) => {
                        // Toggle visibility when clicking legend
                        const index = legendItem.datasetIndex;
                        const ci = legend.chart;
                        const meta = ci.getDatasetMeta(index);
                        meta.hidden = !meta.hidden;
                        ci.update();
                      }
                    }
                  },
                  scales: {
                    y: {
                      type: 'linear',
                      display: true,
                      position: 'left',
                      min: 30,
                      max: 110,
                      title: {
                        display: true,
                        text: 'Temp/Heart Rate'
                      }
                    },
                    y1: {
                      type: 'linear',
                      display: true,
                      position: 'right',
                      min: 0,
                      max: 100,
                      grid: {
                        drawOnChartArea: false
                      },
                      title: {
                        display: true,
                        text: 'Battery'
                      }
                    }
                  }
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Health;