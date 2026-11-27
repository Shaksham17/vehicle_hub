import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaHome, FaCar, FaMotorcycle, FaTruck, 
  FaUser, FaSignOutAlt, FaPlus, FaBars, FaTimes,
  FaUserPlus, FaSignInAlt
} from 'react-icons/fa';
import '../styles/Navbar.css';
// Import custom car logo
import carLogo from '/images/car-logo.png';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { to: '/', icon: FaHome, label: 'Home' },
    { to: '/cars', icon: FaCar, label: 'Cars' },
    { to: '/bikes', icon: FaMotorcycle, label: 'Bikes' },
    { to: '/trucks', icon: FaTruck, label: 'Trucks' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-container">
        {/* Logo */}
        <motion.div 
          className="nav-logo"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link to="/">
            <img src={carLogo} alt="VehicleHub" className="logo-icon" />
            <span className="logo-text">VehicleHub</span>
          </Link>
        </motion.div>

        {/* Desktop Navigation */}
        <div className="nav-links desktop-nav">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link 
              key={to} 
              to={to} 
              className={`nav-link ${isActive(to) ? 'active' : ''}`}
            >
              <Icon className="nav-icon" />
              <span>{label}</span>
              {isActive(to) && (
                <motion.div 
                  className="nav-indicator"
                  layoutId="navIndicator"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="nav-user-section">
              {/* Profile Link - Click on user avatar/name goes to profile */}
              <Link to="/profile" className="nav-user-link">
                <motion.div 
                  className="nav-user"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="user-avatar">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="user-name">{user?.name}</span>
                </motion.div>
              </Link>

              <motion.button
                className="nav-btn-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/add-vehicle')}
              >
                <FaPlus /> Add
              </motion.button>

              <motion.button
                className="nav-btn-logout"
                whileHover={{ scale: 1.1, color: '#ef4444' }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                title="Logout"
              >
                <FaSignOutAlt />
              </motion.button>
            </div>
          ) : (
            <div className="nav-auth">
              <motion.button
                className="nav-btn-login"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login')}
              >
                <FaSignInAlt /> Login
              </motion.button>
              <motion.button
                className="nav-btn-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/signup')}
              >
                <FaUserPlus /> Sign Up
              </motion.button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <motion.button
            className="mobile-menu-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mobile-menu-content">
              {/* Mobile Nav Links */}
              {navLinks.map(({ to, icon: Icon, label }) => (
                <Link 
                  key={to} 
                  to={to} 
                  className={`mobile-link ${isActive(to) ? 'active' : ''}`}
                >
                  <Icon />
                  {label}
                </Link>
              ))}

              <div className="mobile-divider"></div>

              {/* Mobile Auth Links */}
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="mobile-link">
                    <FaUser /> My Profile
                  </Link>
                  <Link to="/dashboard" className="mobile-link">
                    <FaCar /> Dashboard
                  </Link>
                  <Link to="/add-vehicle" className="mobile-link">
                    <FaPlus /> Add Vehicle
                  </Link>
                  <button onClick={handleLogout} className="mobile-link logout">
                    <FaSignOutAlt /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="mobile-link">
                    <FaSignInAlt /> Login
                  </Link>
                  <Link to="/signup" className="mobile-link signup">
                    <FaUserPlus /> Sign Up
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;