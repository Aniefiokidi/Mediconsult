import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: number;
  className?: string;
  description?: string;
}

export const StatCard: React.FC<Props> = ({ label, value, icon, trend, className = '', description }) => (
  <div className={`stat-card ${className}`}>
    <div className="flex items-start justify-between">
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-accent-light flex items-center justify-center text-accent">
          {icon}
        </div>
      )}
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <div className="mt-3">
      <p className="text-2xl font-bold text-text-primary font-sans">{value}</p>
      <p className="text-sm text-text-secondary mt-0.5">{label}</p>
      {description && <p className="text-xs text-text-muted mt-1">{description}</p>}
    </div>
  </div>
);
