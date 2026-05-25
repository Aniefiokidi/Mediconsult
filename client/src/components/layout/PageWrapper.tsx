import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PageWrapper: React.FC<Props> = ({ title, subtitle, actions, children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: 'easeOut' }}
    className={`flex flex-col h-full ${className}`}
  >
    <div className="flex items-start justify-between px-6 py-5 border-b border-border bg-bg-card shrink-0">
      <div>
        <h1 className="text-2xl font-serif text-text-primary">{title}</h1>
        {subtitle && <p className="text-sm text-text-secondary mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 mt-1">{actions}</div>}
    </div>
    <div className="flex-1 p-6 overflow-y-auto">
      {children}
    </div>
  </motion.div>
);
