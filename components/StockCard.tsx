import React from 'react';
import { Stock } from '../types';

interface StockCardProps {
  stock: Stock;
  isSelected: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stock, isSelected, onToggle, onDelete }) => {
  return (
    <div 
      className={`
        group relative flex items-center justify-between p-3 rounded-xl border transition-all duration-200 cursor-pointer
        ${isSelected 
          ? 'bg-blue-50 border-blue-500 shadow-sm dark:bg-blue-900/20 dark:border-blue-400' 
          : 'bg-white border-slate-200 hover:border-blue-300 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600'}
      `}
      onClick={() => onToggle(stock.id)}
    >
      <div className="flex items-center gap-3">
        {/* Checkbox visual */}
        <div className={`
          w-5 h-5 rounded-full border flex items-center justify-center transition-colors
          ${isSelected 
            ? 'bg-blue-500 border-blue-500' 
            : 'border-slate-300 dark:border-slate-500 group-hover:border-blue-400'}
        `}>
          {isSelected && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
        
        <div className="flex flex-col">
          <span className={`font-bold ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-slate-200'}`}>
            {stock.symbol}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {stock.name}
          </span>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(stock.id);
        }}
        className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
        title="Remove stock"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};
