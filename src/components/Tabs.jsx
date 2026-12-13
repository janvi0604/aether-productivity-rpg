import React from 'react';

/**
 * Reusable Tabs component with accessible ARIA roles.
 */
export const Tabs = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="aether-tabs" role="tablist">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`aether-tab-btn ${isActive ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className="tab-count">{tab.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
