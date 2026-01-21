import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { ShoppingBag } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useCartCount } from '@/hooks/api/use-cart';
import { Text } from './text';
import { cn } from '@/utils/cn';

interface CartBadgeProps {
  className?: string;
  color?: string;
}

export function CartBadge({ className, color = '#000' }: CartBadgeProps) {
  const count = useCartCount();
  const router = useRouter();

  return (
    <TouchableOpacity 
      onPress={() => router.push('/cart')}
      className={cn('relative p-2', className)}
    >
      <ShoppingBag size={24} color={color} />
      {count > 0 && (
        <View className="absolute top-0 right-0 bg-primary min-w-[20px] h-5 rounded-full items-center justify-center px-1 border-2 border-white">
          <Text className="text-white text-[10px] font-bold">
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
