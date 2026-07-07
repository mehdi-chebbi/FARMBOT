import React from 'react';
import PropTypes from 'prop-types';

const EditText = ({ 
  placeholder = '', 
  value = '', 
  onChange, 
  type = 'text',
  disabled = false,
  fullWidth = false,
  error = false,
  ...props 
}) => {
  const baseClasses = 'font-inter text-[16px] font-normal leading-[20px] text-left transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';
  
  const inputClasses = `
    ${baseClasses}
    ${fullWidth ? 'w-full' : 'flex-1'}
    ${error ? 'border-red-500 text-red-900' : 'border-[#d1d5db] text-edittext-1'}
    ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-[#ffffff] hover:border-gray-400'}
    border-[1px] border-solid rounded-[8px]
    pt-[12px] pr-[16px] pb-[12px] pl-[16px]
    text-[16px] sm:text-[16px] md:text-[16px]
    placeholder:text-edittext-1
  `?.trim()?.replace(/\s+/g, ' ');
  
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={inputClasses}
      {...props}
    />
  );
};

EditText.propTypes = {
  placeholder: PropTypes?.string,
  value: PropTypes?.string,
  onChange: PropTypes?.func,
  type: PropTypes?.string,
  disabled: PropTypes?.bool,
  fullWidth: PropTypes?.bool,
  error: PropTypes?.bool,
};

export default EditText;