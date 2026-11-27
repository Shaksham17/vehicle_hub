import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaArrowRight, FaEye, FaEyeSlash, FaFileContract, FaShieldAlt } from 'react-icons/fa';
import '../styles/Auth.css';

// Import background images
import bg1 from '/images/bg-1.jpg';
import bg2 from '/images/bg-2.jpg';
import bg3 from '/images/bg-3.jpg';
import bg4 from '/images/bg-4.jpg';
import bg5 from '/images/bg-5.jpg';
// Import custom car logo
import carLogo from '/images/car-logo.png';

// Import Terms and Privacy components
import Terms from './Terms';
import Privacy from './Privacy';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentBg, setCurrentBg] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [termsViewed, setTermsViewed] = useState(false);
  const [privacyViewed, setPrivacyViewed] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const { signup, error, loading } = useAuth();
  const navigate = useNavigate();

  const bgImages = [bg1, bg2, bg3, bg4, bg5];

  // Auto-rotate backgrounds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % bgImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Password strength checker
  const checkPasswordStrength = (pwd) => {
    let strength = 0;
    if (pwd.length >= 6) strength++;
    if (pwd.match(/[a-z]+/)) strength++;
    if (pwd.match(/[A-Z]+/)) strength++;
    if (pwd.match(/[0-9]+/)) strength++;
    if (pwd.match(/[$@#&!]+/)) strength++;
    setPasswordStrength(strength);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    checkPasswordStrength(e.target.value);
  };

  const getStrengthColor = () => {
    if (passwordStrength <= 2) return '#ef4444';
    if (passwordStrength <= 3) return '#f97316';
    if (passwordStrength <= 4) return '#eab308';
    return '#10b981';
  };

  const getStrengthText = () => {
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 3) return 'Fair';
    if (passwordStrength <= 4) return 'Good';
    return 'Strong';
  };

  const handleTermsAgree = () => {
    setTermsViewed(true);
    setShowTermsModal(false);
  };

  const handlePrivacyAgree = () => {
    setPrivacyViewed(true);
    setShowPrivacyModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (!termsViewed || !privacyViewed) {
      alert('Please read and agree to both Terms & Conditions and Privacy Policy');
      return;
    }

    if (!agreed) {
      alert('Please check the agreement box');
      return;
    }

    const result = await signup(name, email, password);
    if (result.success) {
      navigate('/');
    }
  };

  const canAgree = termsViewed && privacyViewed;

  return (
    <div className="auth-page signup-page">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentBg}
          className="auth-bg"
          style={{
            backgroundImage: `url(${bgImages[currentBg]})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
      </AnimatePresence>
      
      <div className="auth-overlay"></div>
      
      <motion.div 
        className="auth-container signup-container"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-card glass-card signup-card">
          <div className="auth-header">
            <motion.div 
              className="auth-logo"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              <img src={carLogo} alt="VehicleHub" className="auth-logo-img" />
            </motion.div>
            <h2>Create Account</h2>
            <p>Join the VehicleHub community</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                className="auth-error"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="signup-form">
            {/* Left Column - Form Fields */}
            <div className="form-column">
              {/* Name Field */}
              <div className="input-group">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <span className="input-highlight"></span>
              </div>

              {/* Email Field */}
              <div className="input-group">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <span className="input-highlight"></span>
              </div>

              {/* Password Field */}
              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={handlePasswordChange}
                  required
                  minLength={6}
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                <span className="input-highlight"></span>
              </div>

              {/* Password Strength Indicator */}
              {password.length > 0 && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className="strength-fill"
                      style={{ 
                        width: `${(passwordStrength / 5) * 100}%`,
                        background: getStrengthColor()
                      }}
                    />
                  </div>
                  <span className="strength-text" style={{ color: getStrengthColor() }}>
                    {getStrengthText()} Password
                  </span>
                </div>
              )}

              {/* Confirm Password Field */}
              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                <span className="input-highlight"></span>
              </div>

              {/* Submit Button */}
              <motion.button 
                type="submit"
                className={`auth-btn ${loading ? 'loading' : ''}`}
                disabled={loading || !agreed || !canAgree}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {loading ? (
                  <span className="btn-loader"></span>
                ) : (
                  <>
                    Create Account
                    <motion.span
                      animate={{ x: isHovered ? 5 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FaArrowRight />
                    </motion.span>
                  </>
                )}
              </motion.button>
            </div>

            {/* Right Column - Terms & Privacy */}
            <div className="terms-column">
              <div className="terms-privacy-section">
                <h3>Agreement</h3>
                <p className="terms-label">Please read and agree to both documents:</p>
                
                <div className="terms-buttons">
                  <button 
                    type="button"
                    className={`terms-btn ${termsViewed ? 'agreed' : ''}`}
                    onClick={() => setShowTermsModal(true)}
                  >
                    <FaFileContract />
                    <span>Terms & Conditions</span>
                    {termsViewed && <span className="check-mark">✅</span>}
                  </button>
                  
                  <button 
                    type="button"
                    className={`terms-btn ${privacyViewed ? 'agreed' : ''}`}
                    onClick={() => setShowPrivacyModal(true)}
                  >
                    <FaShieldAlt />
                    <span>Privacy Policy</span>
                    {privacyViewed && <span className="check-mark">✅</span>}
                  </button>
                </div>

                <div className="terms-status">
                  {canAgree ? (
                    <span className="status-success">✅ Both documents reviewed and agreed</span>
                  ) : (
                    <span className="status-pending">⚠️ Please read and agree to both documents</span>
                  )}
                </div>

                <div className="terms-check">
                  <label>
                    <input 
                      type="checkbox" 
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      disabled={!canAgree}
                    />
                    <span>
                      I confirm that I have read and agree to the 
                      <button 
                        type="button" 
                        className="inline-link"
                        onClick={() => setShowTermsModal(true)}
                      >
                        Terms & Conditions
                      </button>
                      and 
                      <button 
                        type="button" 
                        className="inline-link"
                        onClick={() => setShowPrivacyModal(true)}
                      >
                        Privacy Policy
                      </button>
                    </span>
                  </label>
                </div>
              </div>

              {/* Social Login */}
              <div className="social-login-section">
                <div className="auth-divider">
                  <span>Or sign up with</span>
                </div>
                <div className="social-login">
                  <motion.button 
                    className="social-btn google"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>G</span> Google
                  </motion.button>
                  <motion.button 
                    className="social-btn github"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>G</span> GitHub
                  </motion.button>
                </div>
              </div>

              {/* Auth Footer */}
              <div className="auth-footer">
                <p>
                  Already have an account? <Link to="/login">Sign In</Link>
                </p>
              </div>
            </div>
          </form>
        </div>
      </motion.div>

      {/* Terms Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTermsModal(false)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>
                  <FaFileContract /> Terms & Conditions
                </h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowTermsModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <Terms />
              </div>
              <div className="modal-footer">
                <button 
                  className="modal-agree-btn"
                  onClick={handleTermsAgree}
                >
                  <FaFileContract /> I Have Read & Agree
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Privacy Modal */}
      <AnimatePresence>
        {showPrivacyModal && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrivacyModal(false)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>
                  <FaShieldAlt /> Privacy Policy
                </h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowPrivacyModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <Privacy />
              </div>
              <div className="modal-footer">
                <button 
                  className="modal-agree-btn privacy-agree"
                  onClick={handlePrivacyAgree}
                >
                  <FaShieldAlt /> I Have Read & Agree
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Signup;