import React from 'react';
import { Button } from './Button';

interface Props {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export const EmptyState: React.FC<Props> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    {icon && (
      <div className="w-16 h-16 rounded-2xl bg-accent-light flex items-center justify-center text-accent mb-4">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-serif text-text-primary mb-2">{title}</h3>
    {description && <p className="text-sm text-text-secondary max-w-sm">{description}</p>}
    {action && (
      <Button onClick={action.onClick} className="mt-6">
        {action.label}
      </Button>
    )}
  </div>
);
