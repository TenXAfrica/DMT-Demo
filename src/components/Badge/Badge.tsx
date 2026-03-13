import React from 'react';
import { cn } from '../Button/Button';
import styles from './Badge.module.css';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div className={cn(styles.badge, styles[`variant-${variant}`], className)} {...props} />
  );
}
