import React, { useState, useEffect } from 'react';
import { 
  User, 
  Heart, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Calendar,
  MapPin,
  Tag
} from 'lucide-react';
import './AnimalProfiles.css';

function AnimalProfiles() {
  const [animals, setAnimals] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockAnimals = [
      {
        id: '1',
        name: 'Bessie',
        breed: 'Holstein',
        age: 4,
        weight: 650,
        status: 'healthy',
        location: 'Pasture A',
        lastCheckup: '2024-01-15',
        healthScore: 95,
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400'
      },
      {
        id: '2',
        name: 'Daisy',
        breed: 'Jersey',
        age: 3,
        weight: 450,
        status: 'warning',
        location: 'Pasture B',
        lastCheckup: '2024-01-10',
        healthScore: 78,
        image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=400'
      },
      {
        id: '3',
        name: 'Molly',
        breed: 'Angus',
        age: 5,
        weight: 700,
        status: 'healthy',
        location: 'Pasture A',
        lastCheckup: '2024-01-12',
        healthScore: 92,
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400'
      },
      {
        id: '4',
        name: 'Rosie',
        breed: 'Hereford',
        age: 2,
        weight: 550,
        status: 'critical',
        location: 'Barn',
        lastCheckup: '2024-01-08',
        healthScore: 45,
        image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=400'
      },
      {
        id: '5',
        name: 'Clover',
        breed: 'Holstein',
        age: 6,
        weight: 680,
        status: 'healthy',
        location: 'Pasture C',
        lastCheckup: '2024-01-14',
        healthScore: 88,
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400'
      }
    ];
    setAnimals(mockAnimals);
  }, []);

  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || animal.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const handleDeleteAnimal = (animalId) => {
    if (window.confirm('Are you sure you want to delete this animal?')) {
      setAnimals(animals.filter(animal => animal.id !== animalId));
    }
  };

  return (
    <div className="animal-profiles-page">
      {/* Header */}
      <div className="profiles-header">
        <div className="header-content">
      <h1>Animal Profiles</h1>
          <p>Manage your livestock information and health records</p>
        </div>
        <button 
          className="add-animal-btn"
          onClick={() => setShowAddModal(true)}
        >
          <Plus className="w-5 h-5" />
          Add Animal
        </button>
      </div>

      {/* Search and Filter */}
      <div className="search-filter-container">
        <div className="search-box">
          <Search className="w-5 h-5 text-gray-400" />
        <input
          type="text"
            placeholder="Search animals by name or breed..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
        />
      </div>

        <div className="filter-container">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="healthy">Healthy</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* Animal Grid */}
      <div className="profiles-container">
            {filteredAnimals.map(animal => (
          <div key={animal.id} className="animal-card">
            <div className="card-header">
              <img 
                src={animal.image} 
                alt={animal.name}
                  className="animal-thumbnail"
                />
              <div className="status-badge">
                <span className={`status-indicator ${getStatusColor(animal.status)}`}>
                  {getStatusIcon(animal.status)}
                  {animal.status}
                </span>
              </div>
            </div>
            
            <div className="card-content">
              <h3 className="animal-name">{animal.name}</h3>
              <p className="animal-breed">{animal.breed}</p>
              
              <div className="animal-details">
                <div className="detail-item">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{animal.age} years old</span>
                </div>
                <div className="detail-item">
                  <Activity className="w-4 h-4 text-gray-400" />
                  <span>{animal.weight} kg</span>
                </div>
                <div className="detail-item">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{animal.location}</span>
                </div>
                <div className="detail-item">
                  <Heart className="w-4 h-4 text-gray-400" />
                  <span>Health: {animal.healthScore}%</span>
                </div>
              </div>
              
              <div className="last-checkup">
                <span className="checkup-label">Last Checkup:</span>
                <span className="checkup-date">{animal.lastCheckup}</span>
              </div>
            </div>
            
            <div className="card-actions">
                  <button 
                    className="action-btn view-btn"
                onClick={() => setSelectedAnimal(animal)}
              >
                <User className="w-4 h-4" />
                View Details
              </button>
              <button 
                className="action-btn edit-btn"
                onClick={() => {
                      setSelectedAnimal(animal);
                  setShowEditModal(true);
                    }}
                  >
                <Edit className="w-4 h-4" />
                Edit
                  </button>
                  <button 
                className="action-btn delete-btn"
                onClick={() => handleDeleteAnimal(animal.id)}
              >
                <Trash2 className="w-4 h-4" />
                Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

      {/* No Results */}
      {filteredAnimals.length === 0 && (
        <div className="no-results">
          <User className="w-16 h-16 text-gray-400" />
          <h3>No animals found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Animal Detail Modal */}
      {selectedAnimal && !showEditModal && (
        <div className="modal-overlay" onClick={() => setSelectedAnimal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedAnimal.name}</h2>
                <button 
                className="close-btn"
                onClick={() => setSelectedAnimal(null)}
              >
                ×
                </button>
            </div>

            <div className="modal-body">
              <img 
                src={selectedAnimal.image} 
                alt={selectedAnimal.name}
                className="modal-image"
              />
              
              <div className="animal-info">
                <div className="info-section">
                <h3>Basic Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                      <span className="label">Breed:</span>
                      <span className="value">{selectedAnimal.breed}</span>
                  </div>
                  <div className="info-item">
                      <span className="label">Age:</span>
                      <span className="value">{selectedAnimal.age} years</span>
                  </div>
                  <div className="info-item">
                      <span className="label">Weight:</span>
                      <span className="value">{selectedAnimal.weight} kg</span>
                  </div>
                  <div className="info-item">
                      <span className="label">Location:</span>
                      <span className="value">{selectedAnimal.location}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Health Score:</span>
                      <span className="value">{selectedAnimal.healthScore}%</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Last Checkup:</span>
                      <span className="value">{selectedAnimal.lastCheckup}</span>
                  </div>
                </div>
              </div>

                <div className="info-section">
                  <h3>Health Status</h3>
                  <div className={`status-display ${getStatusColor(selectedAnimal.status)}`}>
                    {getStatusIcon(selectedAnimal.status)}
                    <span className="status-text">{selectedAnimal.status}</span>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

export default AnimalProfiles;
