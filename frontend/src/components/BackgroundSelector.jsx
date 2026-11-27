import React from 'react';
import { motion } from 'framer-motion';
import { FaCheck } from 'react-icons/fa';
import '../styles/BackgroundSelector.css';

const BackgroundSelector = ({ backgrounds, selectedBg, onSelect }) => {
  return (
    <div className="bg-selector">
      <p className="bg-selector-label">Choose Background</p>
      <div className="bg-selector-options">
        {backgrounds.map((bg) => (
          <motion.div
            key={bg.id}
            className={`bg-option ${selectedBg === bg.id ? 'active' : ''}`}
            onClick={() => onSelect(bg.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={bg.thumbnail} alt={bg.name} />
            <div className="bg-option-overlay">
              {selectedBg === bg.id && <FaCheck className="bg-check" />}
            </div>
            <span className="bg-option-name">{bg.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default BackgroundSelector;