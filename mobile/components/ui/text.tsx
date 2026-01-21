import { Text as RNText, TextProps } from 'react-native';
import { cn } from '@/utils/cn';

interface AppTextProps extends TextProps {
  variant?: 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'muted' | 'xs';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
}

export function Text({ className, variant = 'body', weight = 'normal', ...props }: AppTextProps) {
  const variantStyles = {
    display: 'text-display',
    h1: 'text-display', // Legacy mapping
    h2: 'text-display', // Legacy mapping
    h3: 'text-body font-bold', // Legacy mapping
    body: 'text-body',
    small: 'text-small',
    muted: 'text-small text-muted-foreground',
    xs: 'text-xs',
  };

  const weightStyles = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  };

  return (
    <RNText
      className={cn(variantStyles[variant], weightStyles[weight], className)}
      {...props}
    />
  );
}
