import React from 'react';
import { Pressable, PressableProps, ViewStyle, StyleProp } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming 
} from 'react-native-reanimated';

interface ScalePressableProps extends PressableProps {
  children: React.ReactNode;
  scale?: number;
  activeOpacity?: number;
  style?: StyleProp<ViewStyle>;
  className?: string; // Support NativeWind
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ScalePressable({ 
  children, 
  scale = 0.96, 
  activeOpacity = 0.8,
  style,
  ...props 
}: ScalePressableProps) {
  const scaleValue = useSharedValue(1);
  const opacityValue = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
      opacity: opacityValue.value,
    };
  });

  const handlePressIn = () => {
    scaleValue.value = withTiming(scale, { duration: 150 });
    opacityValue.value = withTiming(activeOpacity, { duration: 150 });
  };

  const handlePressOut = () => {
    scaleValue.value = withTiming(1, { duration: 200 });
    opacityValue.value = withTiming(1, { duration: 200 });
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
      {...props}
    >
      {children}
    </AnimatedPressable>
  );
}
