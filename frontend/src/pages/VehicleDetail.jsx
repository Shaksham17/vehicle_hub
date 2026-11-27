import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { vehicleAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ImageGallery from '../components/ImageGallery';
import { FaCar, FaMapMarkerAlt, FaCalendar, FaTachometerAlt, FaUser, FaImages } from 'react-icons/fa';
import '../styles/VehicleDetail.css';

const VehicleDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showGallery, setShowGallery] = useState(false);

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      const data = await vehicleAPI.getById(id);
      setVehicle(data);
    } catch (err) {
      setError('Failed to load vehicle details');
    } finally {
      setLoading(false);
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
      <div className="detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading vehicle details...</p>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="detail-error">
        <span className="error-icon">😕</span>
        <h3>{error || 'Vehicle not found'}</h3>
        <Link to="/" className="btn-back">Go Back Home</Link>
      </div>
    );
  }

  const isOwner = user && vehicle.userId && user.id === vehicle.userId._id;
  const hasImages = vehicle.images && vehicle.images.length > 0;

  return (
    <>
      <motion.div 
        className="vehicle-detail-page"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Back Button */}
        <Link to="/" className="btn-back-detail">
          ← Back to Listings
        </Link>

        <div className="detail-container">
          {/* Image Section */}
          <motion.div 
            className="detail-image-section"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="main-image-container">
              {hasImages ? (
                <>
                  <img 
                    src={vehicle.images[0]} 
                    alt={vehicle.title}
                    className="main-image"
                    onClick={() => setShowGallery(true)}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      const parent = e.target.parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="image-placeholder">
                            <span>${getTypeEmoji(vehicle.type)}</span>
                            <p>No Image Available</p>
                          </div>
                        `;
                      }
                    }}
                  />
                  <button 
                    className="view-gallery-btn"
                    onClick={() => setShowGallery(true)}
                  >
                    <FaImages /> View All {vehicle.images.length} Images
                  </button>
                  {vehicle.images.length > 1 && (
                    <div className="image-count-badge">
                      {vehicle.images.length} photos
                    </div>
                  )}
                </>
              ) : (
                <div className="image-placeholder">
                  <span>{getTypeEmoji(vehicle.type)}</span>
                  <p>No Images Available</p>
                </div>
              )}
            </div>

            {hasImages && vehicle.images.length > 1 && (
              <div className="thumbnail-strip">
                {vehicle.images.slice(0, 4).map((img, index) => (
                  <motion.div
                    key={index}
                    className="thumbnail-item"
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setShowGallery(true)}
                  >
                    <img src={img} alt={`Thumbnail ${index + 1}`} />
                  </motion.div>
                ))}
                {vehicle.images.length > 4 && (
                  <div className="thumbnail-more">
                    +{vehicle.images.length - 4} more
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Info Section */}
          <motion.div 
            className="detail-info-section"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="detail-header">
              <h1>{vehicle.title}</h1>
              <div className="detail-type" style={{ color: getTypeColor(vehicle.type) }}>
                {getTypeEmoji(vehicle.type)} {vehicle.type}
              </div>
            </div>

            <div className="detail-price">
              ₹{vehicle.price?.toLocaleString('en-IN') || '0'}
            </div>

            <div className="detail-specs">
              <div className="spec-item">
                <FaCalendar className="spec-icon" style={{ color: getTypeColor(vehicle.type) }} />
                <div>
                  <span className="spec-label">Year</span>
                  <span className="spec-value">{vehicle.year || 'N/A'}</span>
                </div>
              </div>
              <div className="spec-item">
                <FaTachometerAlt className="spec-icon" style={{ color: getTypeColor(vehicle.type) }} />
                <div>
                  <span className="spec-label">Mileage</span>
                  <span className="spec-value">{vehicle.mileage || '0'} km</span>
                </div>
              </div>
              <div className="spec-item">
                <FaMapMarkerAlt className="spec-icon" style={{ color: getTypeColor(vehicle.type) }} />
                <div>
                  <span className="spec-label">Location</span>
                  <span className="spec-value">{vehicle.location || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="detail-description">
              <h3>Description</h3>
              <p>{vehicle.description || 'No description available'}</p>
            </div>

            <div className="detail-owner">
              <h3>Seller Information</h3>
              <div className="owner-card">
                <div className="owner-avatar">
                  {vehicle.userId?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="owner-info">
                  <p className="owner-name">{vehicle.userId?.name || 'Unknown'}</p>
                  <p className="owner-email">{vehicle.userId?.email || 'No email'}</p>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="detail-actions">
                <Link to={`/edit-vehicle/${vehicle._id}`} className="btn-edit-detail">
                  Edit Vehicle
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Image Gallery Modal */}
      <AnimatePresence>
        {showGallery && (
          <ImageGallery
            images={vehicle.images}
            title={vehicle.title}
            onClose={() => setShowGallery(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default VehicleDetail;
