import React from 'react';
import PropTypes from 'prop-types';

const Header = ({ title = 'Farmbot Agent', className = '' }) => {
  return (
    <header className={`w-full bg-[#ffffff] border-b border-[#e5e7eb] px-4 sm:px-6 lg:px-8 py-4 ${className}`}>
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-[24px] sm:text-[28px] md:text-[32px] font-hanken font-semibold text-[#111827]">
            {title}
          </h1>
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] transition-colors">
              Dashboard
            </a>
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] transition-colors">
              Profile
            </a>
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] transition-colors">
              Settings
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
};

Header.propTypes = {
  title: PropTypes?.string,
  className: PropTypes?.string,
};

export default Header;