import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import Button from './Button';

interface TextDisplayProps {
  text: string;
}

const TextDisplay: React.FC<TextDisplayProps> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset "Copied!" message after 2 seconds
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      // Optionally provide user feedback for copy failure
    });
  }, [text]);

  return (
    <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg shadow-inner border border-gray-200 dark:border-gray-600 w-full">
      <div className="prose dark:prose-invert max-w-none text-gray-900 dark:text-gray-100 break-words overflow-x-auto">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={copyToClipboard} variant="secondary" size="md">
          {copied ? 'Copied!' : 'Copy Text'}
        </Button>
      </div>
    </div>
  );
};

export default TextDisplay;