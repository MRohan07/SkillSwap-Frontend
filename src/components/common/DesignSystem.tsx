import React, { useState, useRef, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

/* =========================================================================
   1. BUTTON COMPONENT
   ========================================================================= */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5 font-bold',
    md: 'px-4 py-2 text-sm rounded-xl gap-2 font-bold',
    lg: 'px-6 py-3 text-base rounded-2xl gap-2.5 font-extrabold',
  };

  const variantClasses = {
    // Primary: Deep Blue / Indigo (#2563EB)
    primary: 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-xs focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1',
    // Secondary: Soft Purple (#7C3AED)
    secondary: 'bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white shadow-xs focus:ring-2 focus:ring-purple-400 focus:ring-offset-1',
    // Accent: Teal / Cyan (#06B6D4)
    accent: 'bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white shadow-xs focus:ring-2 focus:ring-cyan-400 focus:ring-offset-1',
    // Outline: Clean bordered
    outline: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 hover:border-slate-400 active:bg-slate-100',
    // Ghost: Transparent with hover
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-700 active:bg-slate-200',
    // Danger: Red (#DC2626)
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-2 focus:ring-rose-400',
    // Success: Emerald/Green (#16A34A)
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus:ring-2 focus:ring-emerald-400',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center transition-all cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};

/* =========================================================================
   2. CARD COMPONENT
   ========================================================================= */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  variant?: 'default' | 'elevated' | 'bordered' | 'accent';
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  variant = 'default',
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white border border-slate-200/90 shadow-xs',
    elevated: 'bg-white border border-slate-100 shadow-md',
    bordered: 'bg-white border-2 border-slate-200',
    accent: 'bg-gradient-to-br from-blue-50/50 to-purple-50/30 border border-indigo-100 shadow-xs',
  };

  return (
    <div
      className={`rounded-2xl overflow-hidden transition-all ${variantStyles[variant]} ${
        hoverable ? 'hover:shadow-md hover:border-slate-300' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/* =========================================================================
   3. BADGE COMPONENT
   ========================================================================= */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' | 'tag';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 rounded-md font-bold',
    md: 'text-xs px-2.5 py-1 rounded-lg font-bold',
  };

  const variantClasses = {
    primary: 'bg-indigo-50 text-indigo-700 border border-indigo-200/80',
    secondary: 'bg-purple-50 text-purple-700 border border-purple-200/80',
    accent: 'bg-cyan-50 text-cyan-800 border border-cyan-200/80',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200/80',
    error: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
    tag: 'bg-slate-50 text-slate-800 border border-slate-300/70',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 leading-none tracking-tight ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

/* =========================================================================
   4. INPUT & SELECT
   ========================================================================= */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full py-2 text-sm bg-slate-50 border rounded-xl font-medium text-slate-900 transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-hidden ${
            leftIcon ? 'pl-9' : 'pl-3'
          } ${rightIcon ? 'pr-9' : 'pr-3'} ${
            error
              ? 'border-rose-400 focus:border-rose-600 focus:ring-1 focus:ring-rose-500'
              : 'border-slate-200 focus:border-indigo-600 focus:ring-1 focus:ring-blue-500'
          } ${className}`}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
      {!error && helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
};

/* =========================================================================
   5. SEARCHABLE DROPDOWN SELECT
   ========================================================================= */
export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
  category?: string;
}

export interface SearchableSelectProps {
  label?: string;
  placeholder?: string;
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  className?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  placeholder = 'Search & select...',
  options,
  value,
  onChange,
  error,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase()) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(search.toLowerCase()))
  );

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div className={`w-full space-y-1 relative ${className}`} ref={containerRef}>
      {label && <label className="block text-xs font-bold text-slate-700">{label}</label>}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl font-medium text-left flex items-center justify-between transition-colors focus:outline-hidden ${
          error ? 'border-rose-400' : 'border-slate-200 focus:border-indigo-600'
        } ${isOpen ? 'bg-white border-indigo-600 ring-1 ring-blue-500' : ''}`}
      >
        <span className={selectedOption ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 max-h-60 flex flex-col">
          {/* Search Box */}
          <div className="p-2 border-b border-slate-100 bg-slate-50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="overflow-y-auto p-1 flex-1">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400">No matches found</div>
            ) : (
              filteredOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors flex flex-col cursor-pointer ${
                    opt.value === value
                      ? 'bg-indigo-50 text-indigo-900 font-bold'
                      : 'hover:bg-slate-50 text-slate-700 font-medium'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {opt.sublabel && <span className="text-[10px] text-slate-400 truncate">{opt.sublabel}</span>}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   6. EMPTY, LOADING & ERROR STATES
   ========================================================================= */
export interface StateDisplayProps {
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<StateDisplayProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 max-w-lg mx-auto my-6 space-y-3">
      {icon && <div className="text-slate-300 flex justify-center">{icon}</div>}
      <h4 className="text-base font-extrabold text-slate-800">{title}</h4>
      {description && <p className="text-xs text-slate-500 leading-relaxed">{description}</p>}
      {actionText && onAction && (
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionText}
          </Button>
        </div>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading content...' }) => {
  return (
    <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
      <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
      <p className="text-xs font-bold text-slate-600">{message}</p>
    </div>
  );
};

export const ErrorState: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = ({
  title = 'Unable to Load Content',
  message = 'An unexpected error occurred while fetching information.',
  onRetry,
}) => {
  return (
    <div className="p-8 text-center bg-rose-50/50 rounded-3xl border border-rose-200 max-w-lg mx-auto my-6 space-y-3">
      <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mx-auto">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h4 className="text-base font-extrabold text-rose-900">{title}</h4>
      <p className="text-xs text-rose-700 leading-relaxed">{message}</p>
      {onRetry && (
        <div className="pt-2">
          <Button variant="outline" size="sm" onClick={onRetry} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
};
