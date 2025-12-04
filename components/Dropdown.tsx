import React from 'react';

interface DropdownProps<T> {
  label: string;
  options: T[];
  value: string;
  onChange: (value: string) => void;
  getKey: (option: T) => string;
  getLabel: (option: T) => string;
  className?: string;
  disabled?: boolean;
}

const Dropdown = <T,>({
  label,
  options,
  value,
  onChange,
  getKey,
  getLabel,
  className = '',
  disabled = false,
}: React.PropsWithChildren<DropdownProps<T>>): React.ReactElement => {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={label} className="sr-only">
        {label}
      </label>
      <select
        id={label}
        name={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`block w-full py-2.5 px-4 pr-10 border border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base
          ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-800' : ''}
          appearance-none
        `}
        disabled={disabled}
      >
        {options.map((option) => (
          <option key={getKey(option)} value={getKey(option)}>
            {getLabel(option)}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-300">
        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </div>
    </div>
  );
};

export default Dropdown;