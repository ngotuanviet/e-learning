'use client';

import React from 'react';
import { cn } from 'cn';
import { commonClassNames } from '@/constants';

interface BadgeStatusProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title?: string;
  className?: string;
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const BadgeStatus: React.FC<BadgeStatusProps> = ({
  title,
  children,
  className,
  onClick,
  type = 'button',
  ...props
}) => {
  const content = children || title;

  if (!onClick) {
    return (
      <span className={cn(commonClassNames.status, className)}>
        {content}
      </span>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(commonClassNames.status, 'cursor-pointer', className)}
      {...props}
    >
      {content}
    </button>
  );
};

export default BadgeStatus;

