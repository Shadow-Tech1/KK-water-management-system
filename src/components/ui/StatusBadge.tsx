import React from 'react';
import { clsx } from 'clsx';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant = 'default' }) => {
  const getVariantClasses = (variantType: string) => {
    switch (variantType) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-amber-100 text-amber-800';
      case 'danger':
        return 'bg-red-100 text-red-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusVariant = (status: string) => {
    const lowercaseStatus = status.toLowerCase();
    if (lowercaseStatus.includes('completed') || lowercaseStatus.includes('pass') || lowercaseStatus.includes('delivered')) {
      return 'success';
    }
    if (lowercaseStatus.includes('pending') || lowercaseStatus.includes('testing') || lowercaseStatus.includes('transit')) {
      return 'warning';
    }
    if (lowercaseStatus.includes('failed') || lowercaseStatus.includes('returned')) {
      return 'danger';
    }
    if (lowercaseStatus.includes('progress')) {
      return 'info';
    }
    return 'default';
  };

  const finalVariant = variant === 'default' ? getStatusVariant(status) : variant;

  return (
    <span className={clsx(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
      getVariantClasses(finalVariant)
    )}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};