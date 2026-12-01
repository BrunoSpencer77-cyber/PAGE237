import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { mark: 'h-8 w-8 rounded-[10px]', word: 'text-lg', gap: 'gap-2' },
  md: { mark: 'h-10 w-10 rounded-xl', word: 'text-2xl', gap: 'gap-2.5' },
  lg: { mark: 'h-12 w-12 rounded-[14px]', word: 'text-3xl', gap: 'gap-3' },
};

export const Logo: React.FC<LogoProps> = ({ className = '', variant = 'light', size = 'md' }) => {
  const palette = sizes[size];
  const wordColor = variant === 'dark' ? 'text-white' : 'text-slate-900';

  return (
    <span role="img" aria-label="PAGE_237" className={`inline-flex select-none items-center ${palette.gap} ${className}`}>
      <span className={`relative inline-flex shrink-0 items-center justify-center bg-[#005C3E] shadow-sm ${palette.mark}`}>
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" aria-hidden="true">
          <path d="M14.5 35V13.5h10.7a7.25 7.25 0 0 1 0 14.5h-5.7" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36.1 29.4c0 4.42-5.1 9.1-5.1 9.1s-5.1-4.68-5.1-9.1a5.1 5.1 0 1 1 10.2 0Z" fill="#E5A910" stroke="white" strokeWidth="1.7" />
          <circle cx="31" cy="29.4" r="1.65" fill="#005C3E" />
        </svg>
      </span>
      <span className={`inline-flex items-baseline font-semibold leading-none tracking-[-0.04em] ${palette.word} ${wordColor}`}>
        <span>PAGE</span>
        <span className="mx-[0.035em] text-[#E5A910]">_</span>
        <span className="text-[#E5A910]">237</span>
      </span>
    </span>
  );
};
