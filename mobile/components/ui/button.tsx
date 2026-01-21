import { TouchableOpacityProps, ActivityIndicator } from 'react-native';
import { ScalePressable } from './scale-pressable';
import { cn } from '@/utils/cn';
import { Text } from './text';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  loading?: boolean;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  label,
  loading,
  children,
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: 'bg-primary active:opacity-80',
    secondary: 'bg-secondary active:opacity-80',
    outline: 'border border-border bg-transparent active:bg-accent',
    ghost: 'bg-transparent active:bg-accent',
    destructive: 'bg-destructive active:opacity-80',
  };

  const sizeStyles = {
    sm: 'h-9 px-sm rounded-md',
    md: 'h-12 px-md rounded-lg',
    lg: 'h-14 px-lg rounded-xl',
  };

  const textStyles = {
    primary: 'text-primary-foreground',
    secondary: 'text-secondary-foreground',
    outline: 'text-foreground',
    ghost: 'text-foreground',
    destructive: 'text-destructive-foreground',
  };

  return (
    <ScalePressable
      className={cn(
        'flex-row items-center justify-center space-x-2',
        variantStyles[variant],
        sizeStyles[size],
        props.disabled || loading ? 'opacity-50' : '',
        className
      )}
      disabled={props.disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' || variant === 'destructive' ? '#FFF' : '#000'} />
      ) : (
        <>
          {label && (
            <Text variant="body" weight="semibold" className={textStyles[variant]}>
              {label}
            </Text>
          )}
          {children}
        </>
      )}
    </ScalePressable>
  );
}
