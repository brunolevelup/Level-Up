import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
}

export const NBButton: React.FC<ButtonProps> = ({ 
  className, 
  variant = 'primary', 
  size = 'md',
  children, 
  ...props 
}) => {
  const variants = {
    primary: "bg-nb-blue hover:bg-blue-300 text-black",
    secondary: "bg-nb-mint hover:bg-green-300 text-black",
    danger: "bg-red-400 hover:bg-red-300 text-black",
    neutral: "bg-white hover:bg-gray-100 text-black"
  };

  const sizes = {
    sm: "px-3 py-1 text-sm border-2 shadow-neo-hover",
    md: "px-6 py-2 text-base border-4 shadow-neo",
    lg: "px-8 py-3 text-lg border-4 shadow-neo"
  };

  return (
    <button
      className={cn(
        "font-mono font-bold transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none border-black",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
}

export const NBCard: React.FC<CardProps> = ({ 
  className, 
  color = "bg-white", 
  children, 
  ...props 
}) => {
  return (
    <div
      className={cn(
        "border-4 border-black shadow-neo p-4 font-mono",
        color,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const NBInput: React.FC<InputProps> = ({ className, ...props }) => {
  return (
    <input
      className={cn(
        "border-4 border-black p-2 font-mono focus:outline-none focus:ring-0 focus:bg-nb-yellow transition-colors shadow-neo-hover",
        className
      )}
      {...props}
    />
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const NBSelect: React.FC<SelectProps> = ({ className, children, ...props }) => {
  return (
    <div className="relative inline-block w-full">
      <select
        className={cn(
          "appearance-none w-full border-4 border-black bg-white p-2 pr-8 font-mono focus:outline-none shadow-neo-hover cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
        </svg>
      </div>
    </div>
  );
};

export const NBBadge: React.FC<{ children: React.ReactNode, color?: string, className?: string }> = ({ 
  children, 
  color = "bg-nb-pink",
  className 
}) => {
  return (
    <span className={cn(
      "inline-block border-2 border-black px-2 py-0.5 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]",
      color,
      className
    )}>
      {children}
    </span>
  )
}