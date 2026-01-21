import React, { useRef, useState } from 'react';
import { View, FlatList, Image, Dimensions, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { cn } from '@/utils/cn';

const { width } = Dimensions.get('window');

interface ImageCarouselProps {
  images: string[];
  className?: string;
}

export function ImageCarousel({ images, className }: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollOffset / width);
    setActiveIndex(index);
  };

  return (
    <View className={cn('relative', className)}>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={{ width, height: width }}
            className="bg-gray-100"
            resizeMode="cover"
          />
        )}
      />
      
      {images.length > 1 && (
        <View className="absolute bottom-4 left-0 right-0 flex-row justify-center space-x-2">
          {images.map((_, index) => (
            <View
              key={index}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                activeIndex === index ? 'w-6 bg-primary' : 'w-2 bg-gray-300'
              )}
            />
          ))}
        </View>
      )}
    </View>
  );
}
