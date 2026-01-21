import { TextInput, TextInputProps, View } from 'react-native';
import { cn } from '@/utils/cn';
import { Text } from './text';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({ label, error, className, containerClassName, children, ...props }: InputProps & { children?: React.ReactNode }) {
  return (
    <View className={cn('space-y-2', containerClassName)}>
      {label && <Text variant="small" weight="medium">{label}</Text>}
      <View 
        className={cn(
          'flex-row items-center h-12 w-full rounded-lg border border-input bg-background px-3',
          error ? 'border-destructive' : 'focus:border-primary',
          className
        )}
      >
        {children}
        <TextInput
          className="flex-1 text-body text-foreground h-full ml-2"
          placeholderTextColor="#9ca3af"
          {...props}
        />
      </View>
      {error && <Text variant="small" className="text-red-500">{error}</Text>}
    </View>
  );
}
