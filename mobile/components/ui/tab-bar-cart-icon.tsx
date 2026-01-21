import React from 'react';
import { View } from 'react-native';
import { ShoppingBag } from 'lucide-react-native';
import { useCartCount } from '@/hooks/api/use-cart';
import { Text } from './text';

interface TabBarCartIconProps {
  color: string;
}

export function TabBarCartIcon({ color }: TabBarCartIconProps) {
  const count = useCartCount();

  return (
    <View className="relative">
      <ShoppingBag size={24} color={color} strokeWidth={2} />
      {count > 0 && (
        <View className="absolute -top-1 -right-2 bg-black min-w-[16px] h-4 rounded-full items-center justify-center px-[2px] border border-white">
          <Text className="text-white text-[9px] font-bold">
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </View>
  );
}
