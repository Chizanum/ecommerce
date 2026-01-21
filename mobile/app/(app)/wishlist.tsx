import React from 'react';
import { View, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { useWishlist } from '@/context/wishlist-context';
import { useCart, useAddToCart, useUpdateCartItem, useRemoveFromCart } from '@/hooks/api/use-cart';
import { ProductCard } from '@/components/ui/product-card';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import Animated, { FadeInUp } from 'react-native-reanimated';

export default function WishlistScreen() {
  const router = useRouter();
  const { wishlist, isLoading, removeFromWishlist } = useWishlist();
  const { mutate: addToCart } = useAddToCart();
  const { data: cart } = useCart();
  const { mutate: updateQuantity } = useUpdateCartItem();
  const { mutate: removeItem } = useRemoveFromCart();

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const cartItem = cart?.items.find((i: any) => i.productId === item.id);

    return (
      <Animated.View 
        entering={FadeInUp.delay(index * 100).duration(500)}
        className="flex-1 max-w-[50%] p-2"
      >
        <ProductCard 
          product={item} 
          cartQuantity={cartItem?.quantity}
          isWishlisted={true}
          onToggleWishlist={(product) => removeFromWishlist(product.id)}
          onAddToCart={(product) => addToCart({ productId: product.id, quantity: 1 })}
          onUpdateQuantity={(product, newQuantity) => {
            if (newQuantity <= 0) {
              removeItem(product.id);
            } else {
              updateQuantity({ productId: product.id, quantity: newQuantity });
            }
          }}
        />
      </Animated.View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  if (wishlist.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Stack.Screen options={{ headerShown: false }} />
        
        {/* Header */}
        <View className="px-6 py-4 border-b border-gray-100">
          <Text className="text-2xl font-bold text-black">Wishlist</Text>
        </View>

        {/* Empty State */}
        <View className="flex-1 items-center justify-center p-12">
          <Heart size={64} color="#e4e4e7" />
          <Text variant="display" className="text-primary text-2xl mt-6">Your wishlist is empty</Text>
          <Text variant="body" className="text-muted-foreground text-center mt-2">
            Save items you love to your wishlist.
          </Text>
          <Button 
            variant="primary"
            size="lg"
            label="Start Shopping"
            onPress={() => router.push('/products')}
            className="w-full h-14 rounded-full mt-8"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="px-6 py-4 border-b border-gray-100 bg-white">
        <Text className="text-2xl font-bold text-black">Wishlist</Text>
        <Text className="text-sm text-gray-500 mt-1">{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</Text>
      </View>

      <FlatList
        data={wishlist}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120 }}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
