import { View, ViewProps } from 'react-native';
import { cn } from '@/utils/cn';
import React, { useEffect } from 'react';
import { useSharedValue, withRepeat, withTiming, useAnimatedStyle, interpolateColor } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';

export function Skeleton({ className, ...props }: ViewProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.7, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      className={cn('bg-gray-200 rounded-md', className)}
      style={animatedStyle}
      {...props}
    />
  );
}

export function ProductSkeleton() {
  return (
    <View className="flex-1 p-4 space-y-4 max-w-[50%]">
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <View className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-6 w-1/3 mt-2" />
      </View>
    </View>
  );
}
