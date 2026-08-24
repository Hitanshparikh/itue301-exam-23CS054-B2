import React from 'react';

/**
 * LoadingSpinner Component
 * Reusable animated glowing spinner with custom status message
 */
const LoadingSpinner = ({ text = 'Finding great food near you…' }) => {
  return (
    <div className="spinner-wrapper">
      <div className="spinner-glow"></div>
      <p className="text-muted" style={{ fontWeight: 500 }}>
        {text}
      </p>
    </div>
  );
};

export default LoadingSpinner;
