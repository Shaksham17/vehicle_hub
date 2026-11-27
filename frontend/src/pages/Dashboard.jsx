import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleAPI } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaPlus, FaEdit, FaTrash, FaCar, FaUser, FaEnvelope, 
  FaCalendar, FaClock, FaCheckCircle, FaTimesCircle,
  FaFilter, FaList, FaInfoCircle
} from 'react-icons/fa';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchMyVehicles();
  }, []);

  const fetchMyVehicles = async () => {
    try {
      const data = await vehicleAPI.getMyVehicles();
      setVehicles(data);
      
      // Calculate stats
      setStats({
        total: data.length,
        pending: data.filter(v => v.status === 'pending').length,
        approved: data.filter(v => v.status === 'approved').length,
        rejected: data.filter(v => v.status === 'rejected').length,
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
        pending: updatedVehicles.filter(v => v.status === 'pending').length,
        approved: updatedVehicles.filter(v => v.status === 'approved').length,
        rejected: updatedVehicles.filter(v => v.status === 'rejected').length,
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

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        icon: FaClock,
        label: 'Pending',
        className: 'status-pending',
        description: 'Waiting for admin verification'
      },
      approved: {
        icon: FaCheckCircle,
        label: 'Approved',
        className: 'status-approved',
        description: 'Listed on marketplace'
      },
      rejected: {
        icon: FaTimesCircle,
        label: 'Rejected',
        className: 'status-rejected',
        description: 'Verification failed'
      }
    };
    return configs[status] || configs.pending;
  };

  const filteredVehicles = filterStatus === 'all' 
    ? vehicles 
    : vehicles.filter(v => v.status === filterStatus);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Dashboard Header */}
      <motion.div 
        className="dashboard-header"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="dashboard-welcome">
          <div className="dashboard-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="dashboard-user-info">
            <h1>Welcome back, {user?.name || 'User'}!</h1>
            <p>
              <FaEnvelope className="info-icon" />
              {user?.email || 'No email'}
            </p>
          </div>
        </div>
        <Link to="/add-vehicle" className="btn-add-vehicle">
          <FaPlus /> Add New Vehicle
        </Link>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        className="dashboard-stats"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="stat-card total">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>Total Listings</h3>
            <p className="stat-number">{stats.total}</p>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>Pending</h3>
            <p className="stat-number" style={{ color: '#f97316' }}>{stats.pending}</p>
          </div>
        </div>
        <div className="stat-card approved">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>Approved</h3>
            <p className="stat-number" style={{ color: '#10b981' }}>{stats.approved}</p>
          </div>
        </div>
        <div className="stat-card rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <h3>Rejected</h3>
            <p className="stat-number" style={{ color: '#ef4444' }}>{stats.rejected}</p>
          </div>
        </div>
      </motion.div>

      {/* Vehicles List with Filter */}
      <motion.div 
        className="dashboard-vehicles"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="section-header">
          <h2>
            <FaCar className="section-icon" />
            Your Listings
          </h2>
          <div className="filter-controls">
            <button 
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              <FaList /> All ({stats.total})
            </button>
            <button 
              className={`filter-btn pending ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              <FaClock /> Pending ({stats.pending})
            </button>
            <button 
              className={`filter-btn approved ${filterStatus === 'approved' ? 'active' : ''}`}
              onClick={() => setFilterStatus('approved')}
            >
              <FaCheckCircle /> Approved ({stats.approved})
            </button>
            <button 
              className={`filter-btn rejected ${filterStatus === 'rejected' ? 'active' : ''}`}
              onClick={() => setFilterStatus('rejected')}
            >
              <FaTimesCircle /> Rejected ({stats.rejected})
            </button>
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="empty-vehicles">
            <div className="empty-icon">🚗</div>
            <h3>No vehicles found</h3>
            <p>Start selling by listing your first vehicle!</p>
            <Link to="/add-vehicle" className="btn-primary">
              <FaPlus /> List Your First Vehicle
            </Link>
          </div>
        ) : (
          <div className="vehicles-table">
            <div className="table-header">
              <span>Vehicle</span>
              <span>Type</span>
              <span>Price</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {filteredVehicles.map((vehicle, index) => {
              const statusConfig = getStatusConfig(vehicle.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <motion.div 
                  key={vehicle._id}
                  className="table-row"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                >
                  <div className="vehicle-cell">
                    <div className="vehicle-thumbnail">
                      {vehicle.images && vehicle.images.length > 0 ? (
                        <img src={vehicle.images[0]} alt={vehicle.title} />
                      ) : (
                        <span className="thumbnail-placeholder">{getTypeEmoji(vehicle.type)}</span>
                      )}
                    </div>
                    <span className="vehicle-title-cell">{vehicle.title}</span>
                  </div>
                  <span className="vehicle-type">
                    <span className={`type-badge ${vehicle.type}`}>
                      {getTypeEmoji(vehicle.type)} {vehicle.type}
                    </span>
                  </span>
                  <span className="vehicle-price-cell">₹{vehicle.price?.toLocaleString('en-IN') || '0'}</span>
                  <span className="vehicle-status">
                    <span className={`status-badge ${vehicle.status}`}>
                      <StatusIcon />
                      {statusConfig.label}
                    </span>
                    {vehicle.status === 'rejected' && vehicle.rejectionReason && (
                      <div className="rejection-tooltip">
                        <FaInfoCircle className="tooltip-trigger" />
                        <div className="tooltip-content">
                          <strong>Rejection Reason:</strong>
                          <p>{vehicle.rejectionReason}</p>
                        </div>
                      </div>
                    )}
                    {vehicle.status === 'pending' && (
                      <div className="status-tooltip">
                        <FaInfoCircle className="tooltip-trigger" />
                        <div className="tooltip-content">
                          <strong>Verification Pending</strong>
                          <p>Your vehicle is being reviewed by our admin team.</p>
                          <p className="tooltip-small">You'll be notified once verified.</p>
                        </div>
                      </div>
                    )}
                  </span>
                  <div className="vehicle-actions">
                    {vehicle.status !== 'approved' ? (
                      <Link 
                        to={`/edit-vehicle/${vehicle._id}`} 
                        className="btn-edit"
                        title="Edit (Re-submit for verification)"
                      >
                        <FaEdit />
                      </Link>
                    ) : (
                      <span className="action-disabled" title="Approved vehicles cannot be edited">
                        <FaEdit style={{ opacity: 0.3, cursor: 'not-allowed' }} />
                      </span>
                    )}
                    <button 
                      onClick={() => handleDelete(vehicle._id)} 
                      className="btn-delete"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
