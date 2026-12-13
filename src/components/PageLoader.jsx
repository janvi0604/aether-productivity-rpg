import React from 'react';

/**
 * Fallback Loader displayed by React.Suspense during lazy-loaded route transitions.
 */
export const PageLoader = ({ label = 'Summoning Realm Chamber...' }) => {
  return (
    <div className="page-loader-box" role="status" aria-live="polite">
      <div className="arcane-spinner" aria-hidden="true"></div>
      <p className="page-loader-text">{label}</p>
    </div>
  );
};

export default PageLoader;
