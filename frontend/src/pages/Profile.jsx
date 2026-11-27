import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleAPI } from '../utils/api';
import { motion } from 'framer-motion';
import { 
  FaUser, FaEnvelope, FaCalendar, FaCar, 
  FaMotorcycle, FaTruck, FaEdit, FaTrash, 
  FaPlus, FaMapMarkerAlt, FaTachometerAlt 
} from 'react-icons/fa';
import '../styles/Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    cars: 0,
    bikes: 0,
    trucks: 0
  });

  useEffect(() => {
    fetchUserVehicles();
  }, []);

  const fetchUserVehicles = async () => {
    try {
      const data = await vehicleAPI.getMyVehicles();
      setVehicles(data);
      
      // Calculate stats
      setStats({
        total: data.length,
        cars: data.filter(v => v.type === 'car').length,
        bikes: data.filter(v => v.type === 'bike').length,
        trucks: data.filter(v => v.type === 'truck').length,
      });
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    
    try {
      await vehicleAPI.delete(id);
      const updatedVehicles = vehicles.filter(v => v._id !== id);
      setVehicles(updatedVehicles);
      
      // Update stats
      setStats({
        total: updatedVehicles.length,
        cars: updatedVehicles.filter(v => v.type === 'car').length,
        bikes: updatedVehicles.filter(v => v.type === 'bike').length,
        trucks: updatedVehicles.filter(v => v.type === 'truck').length,
      });
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      alert('Failed to delete vehicle');
    }
  };

  const getTypeEmoji = (type) => {
    const emojis = { car: '🚗', bike: '🏍️', truck: '🚛' };
    return emojis[type] || '🚗';
  };

  const getTypeColor = (type) => {
    const colors = { car: '#f97316', bike: '#3b82f6', truck: '#10b981' };
    return colors[type] || '#f97316';
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <motion.div 
        className="profile-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="profile-badge">
              <span className="badge-icon">✅</span>
              Verified Seller
            </div>
          </div>
          
          <div className="profile-info">
            <h1>{user?.name || 'User'}</h1>
            <p className="profile-email">
              <FaEnvelope className="info-icon" />
              {user?.email || 'No email'}
            </p>
            <p className="profile-joined">
              <FaCalendar className="info-icon" />
              Joined {new Date(user?.createdAt).toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric' 
              })}
            </p>
          </div>

          <Link to="/add-vehicle" className="btn-add-profile">
            <FaPlus /> Add New Vehicle
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="profile-stats">
          <div className="stat-card total">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>Total Listings</h3>
              <p className="stat-number">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card cars">
            <div className="stat-icon">🚗</div>
            <div className="stat-info">
              <h3>Cars</h3>
              <p className="stat-number">{stats.cars}</p>
            </div>
          </div>
          <div className="stat-card bikes">
            <div className="stat-icon">🏍️</div>
            <div className="stat-info">
              <h3>Bikes</h3>
              <p className="stat-number">{stats.bikes}</p>
            </div>
          </div>
          <div className="stat-card trucks">
            <div className="stat-icon">🚛</div>
            <div className="stat-info">
              <h3>Trucks</h3>
              <p className="stat-number">{stats.trucks}</p>
            </div>
          </div>
        </div>

        {/* Vehicles Grid */}
        <div className="profile-vehicles">
          <div className="section-header">
            <h2>
              <FaCar className="section-icon" />
              My Listings
            </h2>
            <span className="listing-count">{vehicles.length} vehicles</span>
          </div>

          {vehicles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🚗</div>
              <h3>No vehicles listed yet</h3>
              <p>Start selling by listing your first vehicle!</p>
              <Link to="/add-vehicle" className="btn-primary">
                <FaPlus /> List Your First Vehicle
              </Link>
            </div>
          ) : (
            <div className="vehicles-grid">
              {vehicles.map((vehicle, index) => (
                <motion.div
                  key={vehicle._id}
                  className="vehicle-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Link to={`/vehicle/${vehicle._id}`} className="vehicle-link">
                    <div className="vehicle-image">
                      {vehicle.images && vehicle.images.length > 0 ? (
                        <img src={vehicle.images[0]} alt={vehicle.title} />
                      ) : (
                        <div className="vehicle-placeholder">
                          {getTypeEmoji(vehicle.type)}
                        </div>
                      )}
                      <div className="vehicle-type-badge" style={{ background: getTypeColor(vehicle.type) }}>
                        {vehicle.type}
                      </div>
                    </div>
                    
                    <div className="vehicle-details">
                      <h3 className="vehicle-title">{vehicle.title}</h3>
                      <p className="vehicle-price">₹{vehicle.price?.toLocaleString('en-IN') || '0'}</p>
                      
                      <div className="vehicle-specs">
                        <span>
                          <FaCalendar className="spec-icon" />
                          {vehicle.year || 'N/A'}
                        </span>
                        <span>
                          <FaTachometerAlt className="spec-icon" />
                          {vehicle.mileage || '0'} km
                        </span>
                        <span>
                          <FaMapMarkerAlt className="spec-icon" />
                          {vehicle.location || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="vehicle-actions">
                    <Link 
                      to={`/edit-vehicle/${vehicle._id}`} 
                      className="btn-edit"
                      title="Edit"
                    >
                      <FaEdit />
                    </Link>
                    <button 
                      onClick={() => handleDelete(vehicle._id)} 
                      className="btn-delete"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
