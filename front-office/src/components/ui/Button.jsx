import React from 'react';
import PropTypes from 'prop-types';

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium', 
  disabled = false, 
  type = 'button',
  fullWidth = false,
  rightIcon = null,
  ...props 
}) => {
  const baseClasses = 'font-hanken font-semibold rounded-[8px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center gap-[16px]';
  
  const variants = {
    primary: 'bg-[#2563eb] text-[#ffffff] hover:bg-[#1d4ed8] disabled:bg-gray-400 disabled:cursor-not-allowed',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:border-gray-200 disabled:text-gray-400',
  };
  
  const sizes = {
    small: 'px-4 py-2 text-sm',
    medium: 'pt-[12px] pr-[50px] pb-[12px] pl-[34px] text-[16px] leading-[21px]',
    large: 'px-8 py-4 text-lg',
  };
  
  const buttonClasses = `
    ${baseClasses} 
    ${variants?.[variant]} 
    ${sizes?.[size]} 
    ${fullWidth ? 'w-full' : 'flex-1'} 
    ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
  `?.trim()?.replace(/\s+/g, ' ');
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={buttonClasses}
      {...props}
    >
      <span className="text-center">{children}</span>
      {rightIcon && (
        <img 
          src={rightIcon?.src} 
          alt="icon" 
          className={`w-[${rightIcon?.width}px] h-[${rightIcon?.height}px]`}
        />
      )}
    </button>
  );
};

Button.propTypes = {
  children: PropTypes?.node,
  onClick: PropTypes?.func,
  variant: PropTypes?.oneOf(['primary', 'secondary', 'outline']),
  size: PropTypes?.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes?.bool,
  type: PropTypes?.oneOf(['button', 'submit', 'reset']),
  fullWidth: PropTypes?.bool,
  rightIcon: PropTypes?.shape({
    src: PropTypes?.string,
    width: PropTypes?.number,
    height: PropTypes?.number,
  }),
};

export default Button;