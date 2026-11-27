import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUserShield, FaEnvelope, FaLock, FaArrowRight } from 'react-icons/fa';
import '../styles/Auth.css';
// Import custom car logo
import carLogo from '/images/car-logo.png';

const API_URL = 'http://localhost:5001/api';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting admin login...');
      console.log('API URL:', `${API_URL}/admin/login`);
      
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      console.log('Response status:', response.status);
      
      // Check if response is OK
      if (!response.ok) {
        const text = await response.text();
        console.log('Response text:', text);
        
        // Try to parse as JSON
        let errorMessage = 'Login failed';
        try {
          const data = JSON.parse(text);
          errorMessage = data.message || errorMessage;
        } catch (e) {
          // If not JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('Login success:', data);

      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('adminData', JSON.stringify(data.admin));
      
      navigate('/admin/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page admin-login">
      <div className="admin-bg">
        <div className="auth-overlay"></div>
      </div>
      
      <motion.div 
        className="auth-container"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-card glass-card admin-card">
          <div className="admin-badge">
            <FaUserShield />
          </div>
          
          <div className="auth-header">
            <motion.div 
              className="auth-logo"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              <img src={carLogo} alt="VehicleHub" className="auth-logo-img" />
            </motion.div>
            <h2>Admin Login</h2>
            <p className="auth-subtitle">Access the admin dashboard</p>
          </div>
          
          {error && <div className="auth-error">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                placeholder="Admin Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <span className="input-highlight"></span>
            </div>
            
            <div className="input-group">
              <FaLock className="input-icon" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span className="input-highlight"></span>
            </div>
            
            <motion.button 
              type="submit" 
              className="auth-btn"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <span className="btn-loader"></span>
              ) : (
                <>
                  Login
                  <FaArrowRight />
                </>
              )}
            </motion.button>
          </form>

          <div className="auth-footer">
            <a href="/">← Back to Main Site</a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;