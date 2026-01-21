import { View, ViewProps } from 'react-native';
import { cn } from '@/utils/cn';

interface CardProps extends ViewProps {
  variant?: 'default' | 'outline' | 'ghost';
}

export function Card({ className, variant = 'default', ...props }: CardProps) {
  const variantStyles = {
    default: 'bg-card shadow-sm border border-border',
    outline: 'border border-border bg-transparent',
    ghost: 'bg-muted',
  };

  return (
    <View
      className={cn('p-lg rounded-xl', variantStyles[variant], className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ViewProps) {
  return <View className={cn('mb-4', className)} {...props} />;
}

export function CardContent({ className, ...props }: ViewProps) {
  return <View className={cn('', className)} {...props} />;
}

export function CardFooter({ className, ...props }: ViewProps) {
  return <View className={cn('mt-6 pt-4 border-t border-gray-100', className)} {...props} />;
}
