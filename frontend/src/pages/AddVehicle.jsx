import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCar, FaUpload, FaTimes, FaArrowLeft, FaCheckCircle, FaChartLine } from 'react-icons/fa';
import { vehicleAPI } from '../utils/api';
import PriceEstimator from '../components/PriceEstimator';
import '../styles/AddVehicle.css';

const AddVehicle = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    type: 'car',
    price: '',
    year: new Date().getFullYear() - 3,
    mileage: '',
    location: '',
    description: '',
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showPriceEstimator, setShowPriceEstimator] = useState(true);
  const [estimatedPrice, setEstimatedPrice] = useState(null);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle price selection from estimator
  const handlePriceSelect = (price) => {
    setFormData((prev) => ({
      ...prev,
      price: price.toString()
    }));
    setEstimatedPrice(price);
    setShowPriceEstimator(false);
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate files
    const validFiles = files.filter((file) => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (!isValidType) {
        alert(`${file.name} is not an image file`);
        return false;
      }
      if (!isValidSize) {
        alert(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    });

    // Check total number of images
    if (imagePreviews.length + validFiles.length > 10) {
      alert('Maximum 10 images allowed');
      return;
    }

    // Create previews
    const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    setImages((prev) => [...prev, ...validFiles]);
  };

  // Remove an image
  const removeImage = (index) => {
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(imagePreviews[index]);
    
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');
    setUploadProgress(0);

    // Validate images
    if (images.length === 0) {
      setError('Please add at least one image');
      setLoading(false);
      return;
    }

    // Validate price
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Please set a valid price for your vehicle');
      setLoading(false);
      return;
    }

    // Create FormData for file upload
    const formDataToSend = new FormData();
    
    // Append text fields
    formDataToSend.append('title', formData.title);
    formDataToSend.append('type', formData.type);
    formDataToSend.append('price', formData.price);
    formDataToSend.append('year', formData.year);
    formDataToSend.append('mileage', formData.mileage);
    formDataToSend.append('location', formData.location);
    formDataToSend.append('description', formData.description);
    
    // Append images
    images.forEach((image) => {
      formDataToSend.append('images', image);
    });

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Use vehicleAPI.create which handles FormData
      const result = await vehicleAPI.create(formDataToSend);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Set success message
      setSuccessMessage(
        '✅ Your vehicle has been submitted for verification! ' +
        'An admin will review it shortly. You will be notified once approved. ' +
        'You can track the status in your dashboard.'
      );

      // Reset form after successful submission
      setFormData({
        title: '',
        type: 'car',
        price: '',
        year: new Date().getFullYear() - 3,
        mileage: '',
        location: '',
        description: '',
      });
      setImages([]);
      setImagePreviews([]);
      setEstimatedPrice(null);
      setShowPriceEstimator(true);

      // Navigate to dashboard after 3 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 4000);
      
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to create vehicle');
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-vehicle-page">
      <motion.div 
        className="add-vehicle-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="add-vehicle-header">
          <FaCar className="header-icon" />
          <h1>List Your Vehicle</h1>
          <p>Fill in the details to list your vehicle for sale</p>
        </div>

        {/* Success Message */}
        <AnimatePresence>
          {successMessage && (
            <motion.div 
              className="form-success"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <FaCheckCircle className="success-icon" />
              <div>
                <strong>Submitted Successfully!</strong>
                <p>{successMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              className="form-error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <span>⚠️</span> {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Progress */}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <div className="upload-progress">
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <span className="progress-text">{uploadProgress}% uploaded</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="add-vehicle-form">
          {/* Row 1: Title */}
          <div className="form-group">
            <label>
              <span className="required">*</span> Vehicle Title
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g., Honda Civic 2020"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* Row 2: Type and Price */}
          <div className="form-row">
            <div className="form-group">
              <label>
                <span className="required">*</span> Vehicle Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="car">🚗 Car</option>
                <option value="bike">🏍️ Bike</option>
                <option value="truck">🚛 Truck</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <span className="required">*</span> Price (₹)
              </label>
              <input
                type="number"
                name="price"
                placeholder="e.g., 500000"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
              />
              {estimatedPrice && (
                <motion.div 
                  className="price-suggestion-badge"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <FaChartLine className="badge-icon" />
                  <span>Suggested: ₹{estimatedPrice.toLocaleString('en-IN')}</span>
                </motion.div>
              )}
            </div>
          </div>

          {/* Row 3: Year, Mileage, Location */}
          <div className="form-row-3">
            <div className="form-group">
              <label>
                <span className="required">*</span> Year
              </label>
              <input
                type="number"
                name="year"
                placeholder="e.g., 2020"
                value={formData.year}
                onChange={handleChange}
                required
                min="1900"
                max={new Date().getFullYear()}
              />
            </div>

            <div className="form-group">
              <label>
                <span className="required">*</span> Mileage (km)
              </label>
              <input
                type="number"
                name="mileage"
                placeholder="e.g., 25000"
                value={formData.mileage}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="form-group">
              <label>
                <span className="required">*</span> Location
              </label>
              <input
                type="text"
                name="location"
                placeholder="e.g., Mumbai"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 4: Description */}
          <div className="form-group">
            <label>
              <span className="required">*</span> Description
            </label>
            <textarea
              name="description"
              placeholder="Describe your vehicle in detail..."
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
            />
          </div>

          {/* Row 5: Image Upload */}
          <div className="form-group">
            <label>Upload Images (Max 10, 5MB each)</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />
              <div className="file-input-label">
                <FaUpload className="upload-icon" />
                <span className="upload-text">Click or drag to upload images</span>
                <span className="upload-hint">JPG, PNG, GIF, WEBP (max 5MB each)</span>
                {images.length > 0 && (
                  <span className="file-count">{images.length} images selected</span>
                )}
              </div>
            </div>

            {/* Image Previews */}
            {imagePreviews.length > 0 && (
              <div className="image-preview-grid">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="image-preview-item">
                    <img src={preview} alt={`Preview ${index + 1}`} />
                    <button 
                      type="button" 
                      className="remove-image-btn"
                      onClick={() => removeImage(index)}
                    >
                      <FaTimes />
                    </button>
                    <span className="image-index">{index + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Price Estimator */}
          {showPriceEstimator && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PriceEstimator 
                onPriceSelect={handlePriceSelect}
                initialData={{
                  type: formData.type,
                  year: formData.year,
                  mileage: formData.mileage
                }}
              />
            </motion.div>
          )}

          {/* Price Estimator Toggle Button */}
          {!showPriceEstimator && (
            <motion.button
              type="button"
              className="show-estimator-btn"
              onClick={() => setShowPriceEstimator(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaChartLine /> Re-calculate Price
            </motion.button>
          )}

          {/* Info Box - Verification Notice */}
          <div className="verification-notice">
            <div className="notice-icon">🛡️</div>
            <div className="notice-content">
              <h4>Verification Process</h4>
              <p>
                Your vehicle will be reviewed by our admin team before being listed publicly.
                This ensures quality and security for all users.
              </p>
              <ul>
                <li>⏳ Status: <strong>Pending Verification</strong></li>
                <li>📧 You'll receive a notification once verified</li>
                <li>📊 Track progress in your dashboard</li>
              </ul>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="btn-loader"></span>
              ) : (
                <>
                  Submit for Verification
                  <FaCar />
                </>
              )}
            </button>
            
            <button 
              type="button" 
              className="btn-cancel"
              onClick={() => navigate('/dashboard')}
            >
              <FaArrowLeft /> Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddVehicle;
