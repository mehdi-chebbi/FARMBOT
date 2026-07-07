import React from 'react';
import PropTypes from 'prop-types';

const Footer = ({ className = '' }) => {
  return (
    <footer className={`w-full bg-[#f9fafb] border-t border-[#e5e7eb] px-4 sm:px-6 lg:px-8 py-6 ${className}`}>
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between">
          <p className="text-[#6b7280] text-sm mb-4 sm:mb-0">
           © All rights reserved OSS 2025.
          </p>
          <div className="flex items-center space-x-6">
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] text-sm transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] text-sm transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-[#6b7280] hover:text-[#2563eb] text-sm transition-colors">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

Footer.propTypes = {
  className: PropTypes?.string,
};

export default Footer;