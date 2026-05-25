import React from 'react';

interface Tab { id: string; label: string; count?: number; }

interface Props {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<Props> = ({ tabs, activeTab, onChange, className = '' }) => (
  <div className={`flex border-b border-border ${className}`}>
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 -mb-px ${
          activeTab === tab.id
            ? 'border-accent text-accent'
            : 'border-transparent text-text-secondary hover:text-text-primary'
        }`}
      >
        {tab.label}
        {tab.count !== undefined && (
          <span className={`text-xs rounded-full px-1.5 py-0.5 ${
            activeTab === tab.id ? 'bg-accent text-white' : 'bg-bg-secondary text-text-muted'
          }`}>
            {tab.count}
          </span>
        )}
      </button>
    ))}
  </div>
);
