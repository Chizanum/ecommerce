import React from 'react';
import { View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScalePressable } from './scale-pressable';
import { Product } from '@/types/api';
import { Text } from './text';
import { Badge } from './badge';
import { Plus, Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import Animated, { useAnimatedStyle, useSharedValue, withSpring, withSequence, withTiming } from 'react-native-reanimated';

// ... other imports

function WishlistButton({ initialIsWishlisted, onToggle }: { initialIsWishlisted: boolean, onToggle: (val: boolean) => void }) {
  const [isWishlisted, setIsWishlisted] = React.useState(initialIsWishlisted);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    setIsWishlisted(initialIsWishlisted);
  }, [initialIsWishlisted]);

  const handlePress = (e: any) => {
    e.stopPropagation();
    const newValue = !isWishlisted;
    setIsWishlisted(newValue);
    onToggle(newValue);
    
    // Pop animation
    scale.value = withSequence(
      withTiming(1.2, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <ScalePressable 
        onPress={handlePress}
        className="w-8 h-8 items-center justify-center rounded-full overflow-hidden"
    >
        <Animated.View style={animatedStyle}>
            <Heart 
                size={16} 
                color={isWishlisted ? "#ef4444" : "#000"} 
                fill={isWishlisted ? "#ef4444" : "transparent"}
            />
        </Animated.View>
    </ScalePressable>
  );
}

interface ProductCardProps {
  product: Product;
  onPress?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  cartQuantity?: number;
  onUpdateQuantity?: (product: Product, newQuantity: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

export function ProductCard({ 
  product, 
  onPress, 
  onAddToCart, 
  cartQuantity = 0, 
  onUpdateQuantity,
  isWishlisted = false,
  onToggleWishlist
}: ProductCardProps) {
  const router = useRouter();
  
  const handlePress = () => {
    if (onPress) {
      onPress(product);
    } else {
      router.push(`/products/${product.id}`);
    }
  };

  const handleAddToCart = (e: any) => {
    e.stopPropagation();
    if (onAddToCart) onAddToCart(product);
  };

  return (
    <ScalePressable 
      activeOpacity={0.9} 
      onPress={handlePress}
      className="flex-1 mb-6 bg-white rounded-[20px] shadow-sm overflow-hidden flex-col"
    >
      <View className="relative aspect-[3/4] w-full mb-0 overflow-hidden rounded-[20px]">
        <LinearGradient
            colors={['#F3F4F6', '#D1D5DB']} // Darker: Gray-100 center to Gray-300 edge
            start={{ x: 0.5, y: 0.5 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
            <Image 
            source={{ uri: product.imageUrl }} 
            className="w-[90%] h-[90%]" 
            resizeMode="contain"
            />
            
            {/* Overlays: Top Left (New) & Top Right (Wishlist) */}
            <View className="absolute top-3 left-3 right-3 flex-row justify-between items-start z-10">
                {/* New Badge */}
                {product.isNew ? (
                <View className="bg-black px-3 py-1 rounded-full">
                    <Text className="text-white text-[10px] font-bold tracking-wide">NEW</Text>
                </View>
                ) : product.discountPercentage ? (
                <View className="bg-red-600 px-3 py-1 rounded-full">
                    <Text className="text-white text-[10px] font-bold tracking-wide">-{product.discountPercentage}%</Text>
                </View>
                ) : <View />}

                {/* Wishlist Button */}
                <WishlistButton 
                    initialIsWishlisted={isWishlisted} 
                    onToggle={() => onToggleWishlist && onToggleWishlist(product)} 
                />
            </View>

            {/* Minimal Tags - Sold Out */}
            {product.stock === 0 && (
            <View className="absolute inset-0 bg-white/60 items-center justify-center z-10">
                <Text variant="small" weight="bold" className="text-black uppercase tracking-wider">Sold Out</Text>
            </View>
            )}

        {/* Quick Add Button - Floating on Image */}
            {product.stock > 0 && (
                <ScalePressable 
                onPress={handleAddToCart}
                className="absolute bottom-3 right-3 w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm z-10"
                activeOpacity={0.8}
                >
                <Plus size={20} color="#000" />
                </ScalePressable>
            )}
        </LinearGradient>
      </View>
      
      <View className="p-3 pt-2">
        {/* Brand Name (Secondary) */}
        <Text className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1" numberOfLines={1}>
            {product.categoryId || 'BRAND'}
        </Text>
        
        {/* Product Name */}
        <Text className="text-sm text-black font-medium mb-1" numberOfLines={1}>
          {product.name}
        </Text>

        {/* Price Section */}
        <View className="flex-row items-center gap-2">
            <Text className={`text-sm font-bold ${product.originalPrice ? 'text-red-600' : 'text-black'}`}>
              ${product.price.toFixed(2)}
            </Text>
            {product.originalPrice && (
              <Text className="text-xs text-gray-400 line-through">
                  ${product.originalPrice.toFixed(2)}
              </Text>
            )}
        </View>
      </View>
    </ScalePressable>
  );
}
