import React from 'react';
import { Button } from './Button';
import { PlusCircle } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = PlusCircle,
  title,
  description,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-slate-900/40 border border-dashed border-slate-800/80 my-4 ${className}`}
    >
      <div className="p-4 rounded-2xl bg-slate-800/50 text-brand-400 border border-slate-700/50 mb-4 shadow-inner">
        <Icon className="w-8 h-8" />
      </div>
      <h4 className="text-base font-bold text-slate-200 mb-1">{title}</h4>
      <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button variant="primary" size="md" onClick={onAction} icon={PlusCircle}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
