import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  className,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  ...props
}) => {
  const variantClasses = {
    primary:
      'bg-indigo-600 text-white hover:bg-indigo-700 border border-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:border-indigo-500',
    secondary:
      'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:border-slate-700',
    outline:
      'bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:border-slate-700',
    ghost:
      'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 dark:bg-rose-500 dark:hover:bg-rose-400 dark:border-rose-500',
  };

  const sizeClasses = {
    sm: 'h-9 px-3 text-xs font-medium rounded-lg gap-1.5',
    md: 'h-10 px-4 text-sm font-medium rounded-lg gap-2',
    lg: 'h-11 px-5 text-sm font-semibold rounded-lg gap-2',
  };

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
};

export const SurfaceCard: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'rounded-xl bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800',
      className
    )}
    {...props}
  />
);

export const FieldLabel: React.FC<
  React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }
> = ({ className, children, required, ...props }) => (
  <label
    className={cn(
      'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5',
      className
    )}
    {...props}
  >
    {children}
    {required && <span className="text-rose-600 dark:text-rose-400 ms-1">*</span>}
  </label>
);

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className,
  ...props
}) => (
  <input
    className={cn(
      'w-full h-10 px-3 rounded-lg text-sm bg-white text-slate-900 border border-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-700 dark:placeholder:text-slate-500',
      className
    )}
    {...props}
  />
);

export const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className,
  ...props
}) => (
  <select
    className={cn(
      'w-full h-10 px-3 rounded-lg text-sm bg-white text-slate-900 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-700',
      className
    )}
    {...props}
  />
);

export const TextAreaInput: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className,
  ...props
}) => (
  <textarea
    className={cn(
      'w-full p-3 rounded-lg text-sm bg-white text-slate-900 border border-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-700 dark:placeholder:text-slate-500',
      className
    )}
    {...props}
  />
);

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  id?: string;
}> = ({ checked, onChange, label, description, id }) => (
  <label
    htmlFor={id}
    className="flex items-start justify-between gap-4 py-2.5 cursor-pointer select-none"
  >
    <span className="flex-1">
      <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
      </span>
      {description && (
        <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {description}
        </span>
      )}
    </span>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer',
        checked ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150',
          checked ? 'ltr:translate-x-6 rtl:-translate-x-6' : 'ltr:translate-x-1 rtl:-translate-x-1'
        )}
      />
    </button>
  </label>
);

export const DialogModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white px-2 py-1 rounded-md cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};
