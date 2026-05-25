export const formatDate = (date: string | Date, opts?: Intl.DateTimeFormatOptions): string => {
  return new Date(date).toLocaleDateString('en-US', opts || { year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatDateTime = (date: string | Date): string => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
};

export const getTimeAgo = (date: string | Date): string => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
};

export const getDaysUntil = (date: string | Date): number => {
  const diff = new Date(date).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const readTime = (content: string): number => {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const getInitials = (firstName: string, lastName?: string): string => {
  return (firstName[0] || '') + (lastName?.[0] || '');
};

export const getModeIcon = (mode: string): string => {
  return { AUDIO: 'ðŸŽ§', VIDEO: 'ðŸ“¹', CHAT: 'ðŸ’¬' }[mode] || 'ðŸ’¬';
};
