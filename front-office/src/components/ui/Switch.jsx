import React from 'react';
import PropTypes from 'prop-types';

const Switch = ({ 
  checked = false, 
  onChange, 
  disabled = false,
  size = 'medium',
  label = '',
  ...props 
}) => {
  const baseClasses = 'relative inline-flex items-center cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500';
  
  const sizes = {
    small: {
      switch: 'w-8 h-4',
      thumb: 'w-3 h-3',
      translate: 'translate-x-4'
    },
    medium: {
      switch: 'w-11 h-6',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5'
    },
    large: {
      switch: 'w-14 h-8',
      thumb: 'w-6 h-6',
      translate: 'translate-x-6'
    }
  };
  
  const currentSize = sizes?.[size];
  
  const switchClasses = `
    ${currentSize?.switch}
    ${checked ? 'bg-[#2563eb]' : 'bg-[#d1d5db]'}
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out
  `?.trim()?.replace(/\s+/g, ' ');
  
  const thumbClasses = `
    ${currentSize?.thumb}
    ${checked ? currentSize?.translate : 'translate-x-0'}
    inline-block transform bg-white rounded-full shadow transition-transform duration-200 ease-in-out
  `?.trim()?.replace(/\s+/g, ' ');
  
  const handleToggle = () => {
    if (!disabled && onChange) {
      onChange(!checked);
    }
  };
  
  return (
    <div className="flex items-center space-x-3">
      <button
        type="button"
        className={`${baseClasses} ${disabled ? 'cursor-not-allowed' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        {...props}
      >
        <span className={switchClasses}>
          <span className={thumbClasses} />
        </span>
      </button>
      {label && (
        <span className={`text-sm font-medium ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>
          {label}
        </span>
      )}
    </div>
  );
};

Switch.propTypes = {
  checked: PropTypes?.bool,
  onChange: PropTypes?.func,
  disabled: PropTypes?.bool,
  size: PropTypes?.oneOf(['small', 'medium', 'large']),
  label: PropTypes?.string,
};

export default Switch;