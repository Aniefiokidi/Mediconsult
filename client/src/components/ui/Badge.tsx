import React from 'react';

type Variant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'accent';

interface Props {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
}

const variantClass: Record<Variant, string> = {
  success: 'bg-green-50 text-green-700 border-green-100',
  warning: 'bg-amber-50 text-amber-700 border-amber-100',
  error: 'bg-red-50 text-red-700 border-red-100',
  info: 'bg-blue-50 text-blue-700 border-blue-100',
  neutral: 'bg-bg-secondary text-text-secondary border-border',
  accent: 'bg-accent-light text-accent border-green-100',
};

export const Badge: React.FC<Props> = ({ variant = 'neutral', children, className = '' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantClass[variant]} ${className}`}>
    {children}
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { variant: Variant; label: string }> = {
    PENDING: { variant: 'warning', label: 'Pending' },
    ACCEPTED: { variant: 'info', label: 'Accepted' },
    COMPLETED: { variant: 'success', label: 'Completed' },
    REJECTED: { variant: 'error', label: 'Rejected' },
    CANCELLED: { variant: 'neutral', label: 'Cancelled' },
    PAID: { variant: 'success', label: 'Paid' },
    REFUNDED: { variant: 'warning', label: 'Refunded' },
    active: { variant: 'success', label: 'Active' },
    cancelled: { variant: 'neutral', label: 'Cancelled' },
    past_due: { variant: 'error', label: 'Past Due' },
    pending: { variant: 'warning', label: 'Pending' },
    processing: { variant: 'info', label: 'Processing' },
    shipped: { variant: 'accent', label: 'Shipped' },
    delivered: { variant: 'success', label: 'Delivered' },
    draft: { variant: 'neutral', label: 'Draft' },
    submitted: { variant: 'warning', label: 'Submitted' },
    published: { variant: 'success', label: 'Published' },
    rejected: { variant: 'error', label: 'Rejected' },
  };
  const config = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};
