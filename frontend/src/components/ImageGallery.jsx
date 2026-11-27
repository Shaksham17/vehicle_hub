import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaChevronLeft, FaChevronRight, FaImage } from 'react-icons/fa';
import '../styles/ImageGallery.css';

const ImageGallery = ({ images, title, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  // If no images, show placeholder
  if (!images || images.length === 0) {
    return (
      <motion.div 
        className="gallery-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className="gallery-modal"
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="gallery-header">
            <h3>{title || 'Vehicle Images'}</h3>
            <button className="gallery-close" onClick={onClose}>
              <FaTimes />
            </button>
          </div>
          <div className="gallery-empty">
            <FaImage className="empty-icon" />
            <p>No images available for this vehicle</p>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === 'Escape') onClose();
  };

  return (
    <motion.div 
      className="gallery-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <motion.div 
        className="gallery-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="gallery-header">
          <div className="gallery-header-left">
            <h3>{title || 'Vehicle Images'}</h3>
            <span className="image-counter">
              {currentIndex + 1} / {images.length}
            </span>
          </div>
          <button className="gallery-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* Main Image */}
        <div className="gallery-main">
          <motion.img
            key={currentIndex}
            src={images[currentIndex]}
            alt={`Vehicle ${currentIndex + 1}`}
            className={`gallery-image ${isZoomed ? 'zoomed' : ''}`}
            onClick={() => setIsZoomed(!isZoomed)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '';
              e.target.alt = 'Image not available';
            }}
          />

          {/* Navigation Buttons */}
          {images.length > 1 && (
            <>
              <button className="gallery-nav prev" onClick={handlePrev}>
                <FaChevronLeft />
              </button>
              <button className="gallery-nav next" onClick={handleNext}>
                <FaChevronRight />
              </button>
            </>
          )}

          {/* Zoom Hint */}
          <div className="zoom-hint">
            Click image to {isZoomed ? 'zoom out' : 'zoom in'}
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="gallery-thumbnails">
            {images.map((img, index) => (
              <motion.div
                key={index}
                className={`thumbnail-item ${index === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img 
                  src={img} 
                  alt={`Thumbnail ${index + 1}`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none';
                  }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ImageGallery;