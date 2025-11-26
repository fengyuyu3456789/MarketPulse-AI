import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

// Simple regex-based replacement for demo purposes to avoid heavy dependencies like react-markdown
// In a full production app, use 'react-markdown' or 'marked'
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  
  return (
    <div className="space-y-4 text-slate-800 dark:text-slate-200 leading-relaxed">
      {lines.map((line, index) => {
        // Headers
        if (line.startsWith('# ')) {
          return <h1 key={index} className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-6 mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">{line.replace('# ', '')}</h1>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={index} className="text-xl font-semibold text-slate-900 dark:text-white mt-5 mb-2">{line.replace('## ', '')}</h2>;
        }
        if (line.startsWith('### ')) {
          return <h3 key={index} className="text-lg font-medium text-slate-800 dark:text-slate-200 mt-3 mb-1">{line.replace('### ', '')}</h3>;
        }
        
        // List items
        if (line.trim().startsWith('* ')) {
          // Highlight bold text within list items
          const text = line.replace('* ', '');
          const parts = text.split(/(\*\*.*?\*\*)/g);
          return (
            <div key={index} className="flex items-start gap-2 ml-4 mb-2">
              <span className="text-blue-500 mt-1.5">•</span>
              <p className="flex-1">
                {parts.map((part, i) => 
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={i} className="font-bold text-slate-900 dark:text-white bg-blue-50 dark:bg-blue-900/30 px-1 rounded">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    <span key={i}>{part}</span>
                  )
                )}
              </p>
            </div>
          );
        }

        // Empty lines
        if (line.trim() === '') {
          return <div key={index} className="h-2"></div>;
        }

        // Paragraphs
        return <p key={index} className="mb-1">{line}</p>;
      })}
    </div>
  );
};

export default MarkdownRenderer;
