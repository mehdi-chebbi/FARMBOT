import React from 'react';
import PropTypes from 'prop-types';

const Sidebar = ({ isOpen = false, onClose, className = '' }) => {
  const steps = [
    { id: 1, title: 'Profile Identification', completed: false, active: true },
    { id: 2, title: 'Location', completed: false, active: false },
    { id: 3, title: 'Farm Details', completed: false, active: false },
    { id: 4, title: 'Crop Parcels Typology', completed: false, active: false },
    { id: 5, title: 'Configuration', completed: false, active: false },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        w-80 bg-[#ffffff] border-r border-[#e5e7eb]
        transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
        transition-transform duration-300 ease-in-out
        ${className}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-[#e5e7eb]">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-hanken font-semibold text-[#111827]">
                Account Setup
              </h2>
              <button 
                onClick={onClose}
                className="lg:hidden p-2 rounded-md hover:bg-gray-100"
                aria-label="Close sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Steps */}
          <div className="flex-1 p-6">
            <div className="space-y-4">
              {steps?.map((step, index) => (
                <div key={step?.id} className="flex items-start space-x-3">
                  {/* Step indicator */}
                  <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${step?.completed 
                      ? 'bg-[#2563eb] text-white' 
                      : step?.active 
                        ? 'bg-[#2563eb] text-white' 
                        : 'bg-[#f3f4f6] text-[#6b7280]'
                    }
                  `}>
                    {step?.completed ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step?.id
                    )}
                  </div>
                  
                  {/* Step content */}
                  <div className="flex-1 min-w-0">
                    <p className={`
                      text-sm font-medium
                      ${step?.active ? 'text-[#2563eb]' : 'text-[#374151]'}
                    `}>
                      {step?.title}
                    </p>
                  </div>
                  
                  {/* Connector line */}
                  {index < steps?.length - 1 && (
                    <div className="absolute left-[1.75rem] mt-8 w-px h-6 bg-[#e5e7eb]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

Sidebar.propTypes = {
  isOpen: PropTypes?.bool,
  onClose: PropTypes?.func,
  className: PropTypes?.string,
};

export default Sidebar;