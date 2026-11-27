import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/VehiclePage.css';

const API_URL = 'http://localhost:5001/api';

const EditVehicle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    type: 'car',
    price: '',
    year: '',
    mileage: '',
    location: '',
    description: '',
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keepExistingImages, setKeepExistingImages] = useState(true);

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      const response = await fetch(`${API_URL}/vehicles/${id}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch vehicle');
      }

      setFormData({
        title: data.title,
        type: data.type,
        price: data.price.toString(),
        year: data.year.toString(),
        mileage: data.mileage.toString(),
        location: data.location,
        description: data.description,
      });
      setExistingImages(data.images || []);
    } catch (err) {
      setError('Failed to load vehicle');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024;
      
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

    if (newImagePreviews.length + validFiles.length > 10) {
      alert('Maximum 10 images allowed');
      return;
    }

    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    setNewImagePreviews([...newImagePreviews, ...newPreviews]);
    setNewImages([...newImages, ...validFiles]);
  };

  const removeNewImage = (index) => {
    const updatedNewImages = newImages.filter((_, i) => i !== index);
    const updatedPreviews = newImagePreviews.filter((_, i) => i !== index);
    setNewImages(updatedNewImages);
    setNewImagePreviews(updatedPreviews);
  };

  const removeExistingImage = (index) => {
    const updatedImages = existingImages.filter((_, i) => i !== index);
    setExistingImages(updatedImages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formDataToSend = new FormData();
    
    // Append text fields
    Object.keys(formData).forEach(key => {
      formDataToSend.append(key, formData[key]);
    });
    
    // Append existing images flag
    formDataToSend.append('keepExistingImages', keepExistingImages.toString());
    
    // Append existing image URLs
    existingImages.forEach((url, index) => {
      formDataToSend.append(`existingImages[${index}]`, url);
    });

    // Append new images
    newImages.forEach((image) => {
      formDataToSend.append('images', image);
    });

    try {
      const response = await fetch(`${API_URL}/vehicles/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formDataToSend,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update vehicle');
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to update vehicle');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.title) {
    return <div className="loading">Loading vehicle details...</div>;
  }

  return (
    <div className="vehicle-form-page">
      <div className="form-container">
        <h2>Edit Vehicle</h2>
        
        {error && <div className="form-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          {/* Form fields same as AddVehicle */}
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Type *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="truck">Truck</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Year *</label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
                min="1900"
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Mileage (km) *</label>
              <input
                type="number"
                name="mileage"
                value={formData.mileage}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
            />
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="form-group">
              <label>Current Images</label>
              <div className="image-preview-grid">
                {existingImages.map((url, index) => (
                  <div key={index} className="image-preview-item">
                    <img src={url} alt={`Vehicle ${index + 1}`} />
                    <button 
                      type="button" 
                      onClick={() => removeExistingImage(index)}
                      className="remove-image-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={keepExistingImages}
                  onChange={(e) => setKeepExistingImages(e.target.checked)}
                />
                Keep existing images
              </label>
            </div>
          )}

          {/* New Images Upload */}
          <div className="form-group">
            <label>Add New Images (Max 10, 5MB each)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="file-input"
            />
            
            {newImagePreviews.length > 0 && (
              <div className="image-preview-grid">
                {newImagePreviews.map((preview, index) => (
                  <div key={index} className="image-preview-item">
                    <img src={preview} alt={`New ${index + 1}`} />
                    <button 
                      type="button" 
                      onClick={() => removeNewImage(index)}
                      className="remove-image-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Vehicle'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditVehicle;