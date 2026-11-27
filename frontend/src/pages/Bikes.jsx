import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { vehicleAPI } from '../utils/api';
import VehicleCard from '../components/VehicleCard';
import { FaMotorcycle } from 'react-icons/fa';
import '../styles/CategoryPage.css';

// Import hero image
import bikesHero from '/images/bikes-hero.jpg';

const Bikes = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await vehicleAPI.getAll('?type=bike');
      setVehicles(data?.vehicles || []);
      setError(null);
    } catch (error) {
      console.error('Error fetching bikes:', error);
      setError('Failed to load bikes');
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading bikes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <span className="error-icon">😕</span>
        <h3>{error}</h3>
        <p>Please try again later</p>
        <button onClick={fetchVehicles} className="btn-retry">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="category-page">
      {/* Hero Section with Background Image */}
      <motion.div 
        className="category-hero bike-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        style={{
          backgroundImage: `url(${bikesHero})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="hero-overlay"></div>
        <div className="category-hero-content">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            {/* Removed the FaMotorcycle icon from here */}
            <h1>Bikes</h1>
            <p>Explore powerful bikes and scooters</p>
            <span className="category-count">{vehicles.length} listings available</span>
          </motion.div>
        </div>
      </motion.div>

      <div className="category-vehicles">
        {vehicles.length > 0 ? (
          <div className="vehicle-grid">
            {vehicles.map((vehicle, index) => (
              <VehicleCard key={vehicle?._id || index} vehicle={vehicle} index={index} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">🏍️</span>
            <h3>No bikes listed yet</h3>
            <p>Be the first to list your bike!</p>
            <button onClick={() => window.location.href = '/add-vehicle'} className="btn-primary">
              List Your Bike
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bikes;