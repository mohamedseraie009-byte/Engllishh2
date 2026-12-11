import type { ReactNode } from 'react';

interface LtrTextProps {
  children: ReactNode;
  className?: string;
  as?: 'span' | 'p' | 'div';
}

export function LtrText({ children, className = '', as = 'span' }: LtrTextProps) {
  const Tag = as;
  return (
    <Tag dir="ltr" className={`ltr-isolate ${className}`}>
      {children}
    </Tag>
  );
}
