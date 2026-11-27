import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaMapMarkerAlt, FaCalendar, FaTachometerAlt, FaClock } from 'react-icons/fa';
import '../styles/VehicleCard.css';
import carLogo from '/images/car-logo.png';

const VehicleCard = ({ vehicle, index }) => {
  if (!vehicle) {
    return null;
  }

  const getTypeEmoji = (type) => {
    const emojis = { car: '🚗', bike: '🏍️', truck: '🚛' };
    return emojis[type] || '🚗';
  };

  const getImageUrl = () => {
    try {
      if (vehicle?.images && Array.isArray(vehicle.images) && vehicle.images.length > 0) {
        const firstImage = vehicle.images[0];
        if (typeof firstImage === 'string') {
          if (firstImage.startsWith('/uploads/')) {
            return `http://localhost:5001${firstImage}`;
          }
          if (firstImage.startsWith('http')) {
            return firstImage;
          }
          return `http://localhost:5001/${firstImage}`;
        }
        return null;
      }
      return null;
    } catch (error) {
      console.error('Error getting image:', error);
      return null;
    }
  };

  const imageUrl = getImageUrl();
  const title = vehicle?.title || 'Untitled Vehicle';
  const price = vehicle?.price || 0;
  const year = vehicle?.year || 'N/A';
  const mileage = vehicle?.mileage || '0';
  const location = vehicle?.location || 'N/A';
  const type = vehicle?.type || 'car';
  const ownerName = vehicle?.userId?.name || 'Unknown';
  const ownerInitial = ownerName.charAt(0).toUpperCase() || 'U';
  const status = vehicle?.status || 'pending';

  // Status badge configuration
  const statusConfig = {
    pending: {
      label: '⏳ Verification Pending',
      className: 'status-pending',
      icon: FaClock
    },
    approved: {
      label: '✅ Verified',
      className: 'status-approved'
    },
    rejected: {
      label: '❌ Rejected',
      className: 'status-rejected'
    }
  };

  const currentStatus = statusConfig[status] || statusConfig.pending;
  const StatusIcon = currentStatus.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay: (index || 0) * 0.1,
        type: 'spring',
        stiffness: 100
      }}
      whileHover={{ y: -10, transition: { duration: 0.2 } }}
      className="vehicle-card-wrapper"
    >
      <Link to={`/vehicle/${vehicle?._id || '#'}`} className="vehicle-card-link">
        <motion.div 
          className="vehicle-card"
          whileHover={{ 
            boxShadow: '0 20px 60px rgba(249, 115, 22, 0.2)',
            transition: { duration: 0.3 }
          }}
        >
          <div className="vehicle-image-container">
            <motion.div 
              className="vehicle-image"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.4 }}
            >
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt={title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none';
                    const parent = e.target.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="vehicle-placeholder">
                          <img src="${carLogo}" alt="Vehicle" class="vehicle-placeholder-logo" />
                          <span style="font-size: 0.8rem; color: #94a3b8; margin-top: 0.5rem; display: block;">
                            No Image
                          </span>
                        </div>
                      `;
                    }
                  }}
                />
              ) : (
                <div className="vehicle-placeholder">
                  <img src={carLogo} alt="Vehicle" className="vehicle-placeholder-logo" />
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem', display: 'block' }}>
                    No Image
                  </span>
                </div>
              )}
            </motion.div>

            {/* Status Badge */}
            <div className={`vehicle-status-badge ${status}`}>
              {status === 'pending' && <FaClock />}
              {status === 'pending' ? 'Pending' : status === 'approved' ? '✓ Approved' : '✗ Rejected'}
            </div>

            <div className="vehicle-type-badge">
              {type}
            </div>

            <motion.button 
              className="favorite-btn"
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={(e) => e.preventDefault()}
            >
              <FaHeart />
            </motion.button>

            <div className="image-overlay">
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="view-details-btn"
              >
                View Details →
              </motion.span>
            </div>
          </div>

          <div className="vehicle-info">
            <motion.h3 
              className="vehicle-title"
              whileHover={{ color: '#f97316' }}
            >
              {title}
            </motion.h3>
            
            <motion.div 
              className="vehicle-price"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              ₹{typeof price === 'number' ? price.toLocaleString('en-IN') : parseInt(price)?.toLocaleString('en-IN') || '0'}
            </motion.div>

            <div className="vehicle-specs">
              <motion.div className="spec-item" whileHover={{ scale: 1.05 }}>
                <FaCalendar className="spec-icon" />
                <span>{year}</span>
              </motion.div>
              <motion.div className="spec-item" whileHover={{ scale: 1.05 }}>
                <FaTachometerAlt className="spec-icon" />
                <span>{mileage} km</span>
              </motion.div>
              <motion.div className="spec-item" whileHover={{ scale: 1.05 }}>
                <FaMapMarkerAlt className="spec-icon" />
                <span>{location}</span>
              </motion.div>
            </div>

            <motion.div 
              className="vehicle-owner"
              whileHover={{ x: 5 }}
            >
              <div className="owner-avatar">
                {ownerInitial}
              </div>
              <span>{ownerName}</span>
            </motion.div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};

export default VehicleCard;
