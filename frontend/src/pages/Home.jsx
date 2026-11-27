import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { vehicleAPI } from '../utils/api';
import { 
  FaCar, FaMotorcycle, FaTruck, FaArrowRight, 
  FaShieldAlt, FaLock, FaBolt, FaSearch 
} from 'react-icons/fa';
import '../styles/Home.css';

// Import images from public folder
import carBg from '/images/car-bg.jpg';
import carCategory from '/images/car-category.jpg';
import bikeCategory from '/images/bike-category.jpg';
import truckCategory from '/images/truck-category.jpg';
// Import custom car logo
import carLogo from '/images/car-logo.png'; // Make sure this file exists

const Home = () => {
  const [stats, setStats] = useState({ total: 0, cars: 0, bikes: 0, trucks: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [cars, bikes, trucks] = await Promise.all([
          vehicleAPI.getAll('?type=car&limit=1'),
          vehicleAPI.getAll('?type=bike&limit=1'),
          vehicleAPI.getAll('?type=truck&limit=1'),
        ]);

        setStats({
          cars: cars.total,
          bikes: bikes.total,
          trucks: trucks.total,
          total: cars.total + bikes.total + trucks.total,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const categories = [
    {
      id: 'car',
      title: 'Cars',
      icon: FaCar,
      description: 'Find your dream car from sedans to SUVs',
      path: '/cars',
      image: carCategory,
      gradient: 'linear-gradient(135deg, rgba(249, 115, 22, 0.9), rgba(234, 88, 12, 0.95))',
      color: '#f97316',
      stats: `${stats.cars} Listings`,
    },
    {
      id: 'bike',
      title: 'Bikes',
      icon: FaMotorcycle,
      description: 'Explore powerful bikes and scooters',
      path: '/bikes',
      image: bikeCategory,
      gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.95))',
      color: '#3b82f6',
      stats: `${stats.bikes} Listings`,
    },
    {
      id: 'truck',
      title: 'Trucks',
      icon: FaTruck,
      description: 'Heavy-duty trucks for every need',
      path: '/trucks',
      image: truckCategory,
      gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.9), rgba(5, 150, 105, 0.95))',
      color: '#10b981',
      stats: `${stats.trucks} Listings`,
    },
  ];

  const features = [
    {
      icon: <FaShieldAlt />,
      title: 'Verified Sellers',
      description: 'All sellers are verified for your safety and peace of mind'
    },
    {
      icon: <FaLock />,
      title: 'Secure Transactions',
      description: 'Your data and transactions are protected with industry-standard security'
    },
    {
      icon: <FaBolt />,
      title: 'Instant Listings',
      description: 'List your vehicle in minutes and reach thousands of buyers instantly'
    },
    {
      icon: <FaSearch />,
      title: 'Smart Search',
      description: 'Find exactly what you need with our advanced filtering system'
    }
  ];

  return (
    <div className="homepage">
      {/* ========== HERO SECTION ========== */}
      <motion.div 
        className="hero-fullscreen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="hero-background">
          <div className="hero-overlay"></div>
          <motion.div 
            className="hero-bg-image"
            style={{ 
              backgroundImage: `url(${carBg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </div>

        <div className="hero-content">
          <motion.div 
            className="hero-text"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.div 
              className="hero-badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              🚀 India's Trusted Vehicle Marketplace
            </motion.div>

            <motion.h1 
              className="hero-title"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              Find Your <span className="highlight">Perfect</span> Ride
            </motion.h1>

            <motion.p 
              className="hero-subtitle"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Discover thousands of verified vehicles from trusted sellers across India.
              From luxury cars to everyday bikes, find your perfect match today.
            </motion.p>

            <motion.div 
              className="hero-stats"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <div className="stat-item">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">Total Listings</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">95%</span>
                <span className="stat-label">Satisfaction Rate</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Customer Support</span>
              </div>
            </motion.div>

            <motion.div 
              className="hero-actions"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Link to="/cars" className="btn-hero-primary">
                Explore Vehicles
                <FaArrowRight className="btn-icon" />
              </Link>
              <Link to="/add-vehicle" className="btn-hero-secondary">
                Sell Your Vehicle
              </Link>
            </motion.div>
          </motion.div>

          <motion.div 
            className="scroll-indicator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <span>Scroll to explore</span>
            <motion.div 
              className="scroll-arrow"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ↓
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* ========== CATEGORIES SECTION ========== */}
      <motion.div 
        className="categories-section"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="section-header">
          <motion.div 
            className="section-badge"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
          >
            Browse by Category
          </motion.div>
          <h2 className="section-title">Choose Your <span className="highlight">Vehicle</span> Type</h2>
          <p className="section-subtitle">Explore our extensive collection of vehicles across all categories</p>
        </div>

        <div className="categories-grid">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              className="category-card"
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.6, 
                delay: index * 0.15,
                type: "spring",
                stiffness: 100
              }}
              whileHover={{ 
                y: -15,
                transition: { duration: 0.2 }
              }}
            >
              <Link to={category.path} className="category-link">
                <div className="category-image-container">
                  <div className="category-image">
                    <img 
                      src={category.image} 
                      alt={category.title}
                      className="category-img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `
                          <div class="category-fallback" style="background: ${category.gradient}; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">
                            <span style="font-size: 4rem; color: white;">${category.icon}</span>
                          </div>
                        `;
                      }}
                    />
                    <div className="category-overlay" style={{ background: category.gradient }}>
                      <span className="category-explore">
                        Explore {category.title} <FaArrowRight className="explore-icon" />
                      </span>
                    </div>
                  </div>
                </div>

                <div className="category-content">
                  <div className="category-header">
                    <category.icon className="category-icon" style={{ color: category.color }} />
                    <h3 className="category-title">{category.title}</h3>
                  </div>
                  <p className="category-description">{category.description}</p>
                  <div className="category-footer">
                    <span className="category-stats">{category.stats}</span>
                    <span className="category-arrow">→</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ========== FEATURES SECTION ========== */}
      <motion.div 
        className="features-section"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="section-header">
          <h2 className="section-title">Why Choose <span className="highlight">VehicleHub</span></h2>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ 
                y: -8,
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
              }}
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ========== CTA SECTION ========== */}
      <motion.div 
        className="cta-section"
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="cta-content">
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            <h2 className="cta-title">Ready to Find Your Dream Vehicle?</h2>
            <p className="cta-subtitle">Join thousands of satisfied customers who found their perfect ride</p>
            <Link to="/add-vehicle" className="btn-cta">
              Start Your Journey
              <FaArrowRight className="btn-icon" />
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
