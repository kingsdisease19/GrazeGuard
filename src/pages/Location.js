import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Circle } from 'react-leaflet';
import { database } from '../firebase'; // Import your Firebase configuration
import { ref, onValue, off } from 'firebase/database';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Location.css';

// Fix marker icon path
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function Location() {
  const [animals, setAnimals] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [paths, setPaths] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [geofenceRadius, setGeofenceRadius] = useState(2); // in km
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const markerRefs = useRef({});

  // Farm coordinates
  const farmLat = -15.4070;
  const farmLon = 28.2865;

  useEffect(() => {
    const animalsRef = ref(database, 'livestock');
    
    const handleData = (snapshot) => {
      try {
        const data = snapshot.val();
        
        if (data) {
          // Convert Firebase object to array
          const animalsArray = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          }));
          setAnimals(animalsArray);

          // Update paths and check geofence
          const newPaths = { ...paths };
          const newAlerts = [];
          
          animalsArray.forEach((animal) => {
            // Update paths
            if (!newPaths[animal.id]) newPaths[animal.id] = [];
            if (animal.lat && animal.lon) {
              const last = newPaths[animal.id].slice(-1)[0];
              if (!last || last[0] !== animal.lat || last[1] !== animal.lon) {
                newPaths[animal.id].push([animal.lat, animal.lon]);
              }

              // Check geofence violation
              const distance = getDistanceKm(farmLat, farmLon, animal.lat, animal.lon);
              if (distance > geofenceRadius) {
                newAlerts.push({
                  id: animal.id,
                  name: animal.name || animal.id,
                  distance: distance.toFixed(2),
                  timestamp: new Date().toLocaleTimeString()
                });
              }
            }
          });

          setPaths(newPaths);
          if (newAlerts.length > 0) {
            setAlerts(prev => [...newAlerts, ...prev].slice(0, 20)); // Keep last 20 alerts
          }
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error processing livestock data:', err);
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
  }, [geofenceRadius]);

  function MoveToSelected({ animal }) {
    const map = useMap();
    useEffect(() => {
      if (animal && animal.lat && animal.lon) {
        map.flyTo([animal.lat, animal.lon], 15, { duration: 1.5 });
      }
    }, [animal]);
    return null;
  }

  const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const selectedAnimal = animals.find((a) => a.id === selectedId);
  const etaMinutes = selectedAnimal?.lat
    ? (getDistanceKm(farmLat, farmLon, selectedAnimal.lat, selectedAnimal.lon) / 1.5) * 60
    : null;

  if (loading) return <div className="loading-message">Loading livestock location data...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  return (
    <div className="location-page">
      <h2>📍 Live Livestock Tracking</h2>

      <div className="tracker-controls">
        <div className="control-group">
          <select value={selectedId || ''} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="">-- Select Animal --</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name || a.id} ({a.battery || '?'}%)
              </option>
            ))}
          </select>
          
          <div className="geofence-control">
            <label>Geofence Radius (km):</label>
            <input 
              type="range" 
              min="1" 
              max="10" 
              step="0.5"
              value={geofenceRadius}
              onChange={(e) => setGeofenceRadius(parseFloat(e.target.value))}
            />
            <span>{geofenceRadius} km</span>
          </div>
        </div>

        {etaMinutes && (
          <div className="eta-info">
            ETA to farm: ~{Math.round(etaMinutes)} mins | Distance: {getDistanceKm(
              farmLat, farmLon, 
              selectedAnimal.lat, selectedAnimal.lon
            ).toFixed(2)} km
          </div>
        )}
      </div>

      <div className="map-alerts-container">
        <div className="map-wrapper">
          <MapContainer 
            center={[farmLat, farmLon]} 
            zoom={14} 
            style={{ height: '100%', width: '100%' }}
            whenCreated={(map) => map.invalidateSize()}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Geofence visualization */}
            <Circle
              center={[farmLat, farmLon]}
              radius={geofenceRadius * 1000} // Convert km to meters
              color="blue"
              fillColor="blue"
              fillOpacity={0.1}
            />
            
            {animals.map((a) =>
              a.lat && a.lon ? (
                <Marker
                  key={a.id}
                  position={[a.lat, a.lon]}
                  ref={(ref) => (markerRefs.current[a.id] = ref)}
                  icon={L.icon({
                    ...L.Icon.Default.prototype.options,
                    iconUrl: a.battery < 20 ? 
                      'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png' :
                      a.battery < 50 ?
                      'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png' :
                      L.Icon.Default.prototype.options.iconUrl
                  })}
                >
                  <Popup>
                    <strong>{a.name || a.id}</strong><br />
                    Status: {a.status || 'Normal'}<br />
                    Temp: {a.temperature || 'N/A'}°C<br />
                    Heart: {a.heartRate || 'N/A'} bpm<br />
                    Battery: <span className={a.battery < 20 ? 'low-battery' : ''}>
                      {a.battery || '?'}%
                    </span>
                  </Popup>
                </Marker>
              ) : null
            )}
            
            {selectedAnimal && <MoveToSelected animal={selectedAnimal} />}

            {/* Trails for each animal */}
            {Object.entries(paths).map(([id, polyline]) => (
              <Polyline 
                key={id} 
                positions={polyline} 
                color={id === selectedId ? '#ff0000' : '#ff5722'} 
                weight={3} 
                opacity={0.7} 
              />
            ))}
          </MapContainer>
        </div>

        {/* Alerts panel */}
        <div className="alerts-panel">
          <h3>⚠️ Geofence Alerts</h3>
          {alerts.length > 0 ? (
            <ul>
              {alerts.map((alert, index) => (
                <li key={`${alert.id}-${index}`} className="alert-item">
                  <strong>{alert.name}</strong> is {alert.distance} km from farm
                  <span className="alert-time">{alert.timestamp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="no-alerts">No geofence violations detected</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Location;