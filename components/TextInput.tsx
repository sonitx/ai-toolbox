import React, { useRef, useEffect } from 'react';

interface TextInputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
  placeholder?: string;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  disabled?: boolean;
}

const TextInput: React.FC<TextInputProps> = ({
  label,
  value,
  onChange,
  className = '',
  placeholder,
  rows = 3,
  minRows = 3, // New prop for minimum rows
  maxRows = 10, // New prop for maximum rows
  disabled = false,
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height to recalculate
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;

      // Cap height to maxRows if provided
      const lineHeight = parseFloat(getComputedStyle(textareaRef.current).lineHeight);
      const minHeight = minRows * lineHeight + textareaRef.current.clientHeight - textareaRef.current.scrollHeight;
      const maxHeight = maxRows * lineHeight + textareaRef.current.clientHeight - textareaRef.current.scrollHeight;

      if (textareaRef.current.scrollHeight < minHeight) {
        textareaRef.current.style.height = `${minHeight}px`;
      } else if (textareaRef.current.scrollHeight > maxHeight) {
        textareaRef.current.style.height = `${maxHeight}px`;
        textareaRef.current.style.overflowY = 'auto'; // Enable scroll if content exceeds max height
      } else {
        textareaRef.current.style.overflowY = 'hidden'; // Hide scroll otherwise
      }
    }
  }, [value, minRows, maxRows]);


  return (
    <div className={`w-full ${className}`}>
      <label htmlFor={label} className="sr-only">
        {label}
      </label>
      <textarea
        id={label}
        name={label}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows} // Initial rows, will be overridden by useEffect if dynamic resizing
        ref={textareaRef}
        className={`block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-gray-900 bg-white dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base resize-none
          ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-800' : ''}
        `}
        disabled={disabled}
        {...props}
      ></textarea>
    </div>
  );
};

export default TextInput;