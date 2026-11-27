import React from 'react';
import carLogo from '/images/car-logo.png'; // Adjust path as needed

const VehicleLogo = ({ className, size = 'default' }) => {
  const sizes = {
    small: 'w-6 h-6',
    default: 'w-8 h-8',
    large: 'w-12 h-12',
    xl: 'w-16 h-16',
    '2xl': 'w-24 h-24',
  };

  return (
    <img 
      src={carLogo} 
      alt="VehicleHub Logo" 
      className={`${sizes[size] || sizes.default} ${className || ''}`}
    />
  );
};

export default VehicleLogo;