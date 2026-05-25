import React from 'react';

interface Props {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClass = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg' };

const getInitials = (name?: string): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
};

const stringToColor = (str: string): string => {
  const colors = ['#1B6B4A', '#2563EB', '#7C3AED', '#DC2626', '#D97706', '#0891B2'];
  let hash = 0;
  for (const c of str) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

export const Avatar: React.FC<Props> = ({ src, name, size = 'md', className = '' }) => {
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'avatar'}
        className={`${sizeClass[size]} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  const bg = stringToColor(name || 'User');
  const initials = getInitials(name);

  return (
    <div
      className={`${sizeClass[size]} rounded-full flex items-center justify-center text-white font-medium uppercase shrink-0 ${className}`}
      style={{ backgroundColor: bg }}
    >
      {initials}
    </div>
  );
};
