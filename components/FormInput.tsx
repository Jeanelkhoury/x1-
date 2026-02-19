
import React from 'react';

interface FormInputProps {
  label: string;
  placeholder?: string;
  type?: 'text' | 'url' | 'email' | 'textarea' | 'select';
  options?: string[];
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  className?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  placeholder,
  type = 'text',
  options,
  value,
  onChange,
  rows = 3,
  className = ""
}) => {
  const baseClasses = "w-full rounded-lg border border-slate-700 bg-slate-800/40 p-3 text-slate-100 placeholder-slate-500 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-sm font-medium text-slate-400">{label}</label>
      {type === 'textarea' ? (
        <textarea
          rows={rows}
          className={baseClasses}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : type === 'select' ? (
        <select
          className={baseClasses}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options?.map((opt) => (
            <option key={opt} value={opt} className="bg-slate-900">
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          className={baseClasses}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
};
