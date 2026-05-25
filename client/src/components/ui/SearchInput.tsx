import React, { useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { debounce } from '../../utils/debounce';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export const SearchInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Search...',
  debounceMs = 300,
  className = '',
}) => {
  const debouncedChange = useCallback(
    debounce((v: string) => onChange(v), debounceMs),
    [onChange, debounceMs]
  );

  return (
    <div className={`relative ${className}`}>
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
      <input
        type="text"
        defaultValue={value}
        onChange={(e) => debouncedChange(e.target.value)}
        placeholder={placeholder}
        className="input-base pl-9 pr-8"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-text-muted hover:text-text-primary"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
};
