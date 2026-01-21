import { View, ViewProps } from 'react-native';
import { cn } from '@/utils/cn';
import { Text } from './text';

interface BadgeProps extends ViewProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'destructive' | 'warning';
  label: string;
}

export function Badge({ label, className, variant = 'secondary', ...props }: BadgeProps) {
  const variantStyles = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    outline: 'border border-border bg-transparent',
    success: 'bg-green-100',
    destructive: 'bg-destructive/10',
    warning: 'bg-orange-100',
  };

  const textStyles = {
    primary: 'text-primary-foreground',
    secondary: 'text-secondary-foreground',
    outline: 'text-foreground',
    success: 'text-green-700',
    destructive: 'text-destructive',
    warning: 'text-orange-700',
  };

  return (
    <View
      className={cn('px-2.5 py-xs rounded-full self-start', variantStyles[variant], className)}
      {...props}
    >
      <Text variant="small" weight="semibold" className={textStyles[variant]}>
        {label}
      </Text>
    </View>
  );
}
