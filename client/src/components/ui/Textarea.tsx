import React from 'react';

interface Props extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  showCount?: boolean;
  maxLength?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, Props>(
  ({ label, error, showCount, maxLength, className = '', id, value, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const count = typeof value === 'string' ? value.length : 0;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium text-text-primary">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          maxLength={maxLength}
          className={`input-base resize-y min-h-[100px] ${error ? 'border-red-400' : ''} ${className}`}
          {...props}
        />
        <div className="flex justify-between">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {showCount && maxLength && (
            <p className="text-xs text-text-muted ml-auto">{count}/{maxLength}</p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
