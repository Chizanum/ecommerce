import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Image, Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ShoppingBag, Share2, Heart } from 'lucide-react-native';
import { useProduct } from '@/hooks/api/use-products';
import { useAddToCart } from '@/hooks/api/use-cart';
import { useAuth } from '@clerk/clerk-expo';
import { userService } from '@/services/user';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import Animated, { FadeIn, FadeInDown, SlideInDown } from 'react-native-reanimated';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: product, isLoading } = useProduct(id as string);
  const { mutate: addToCart, isPending: isAddingToCart } = useAddToCart();
  const { isSignedIn, getToken } = useAuth();
  
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const trackView = async () => {
        if (isSignedIn && product) {
            try {
                const token = await getToken();
                if (token) {
                    await userService.trackProductView(token, product.id);
                }
            } catch (e) {
                console.log('Failed to track view', e);
            }
        }
    };
    trackView();
  }, [product, isSignedIn]);

  if (isLoading || !product) {
     return (
        <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: false }} />
            
            {/* Skeleton Image Header */}
            <View className="w-full h-[50vh] bg-muted" />
            
            {/* Skeleton Content Sheet */}
            <View className="-mt-8 bg-background rounded-t-3xl px-6 pt-8">
                <View className="w-12 h-1 bg-muted rounded-full self-center mb-6" />
                
                {/* Title & Price Skeleton */}
                <View className="flex-row justify-between items-start mb-4">
                    <View className="flex-1 mr-4">
                        <View className="h-10 w-3/4 bg-muted rounded-lg mb-2" />
                        <View className="h-4 w-1/2 bg-muted rounded-md" />
                    </View>
                    <View className="h-8 w-20 bg-muted rounded-lg" />
                </View>
                
                {/* Description Skeleton */}
                <View className="my-6 space-y-2">
                    <View className="h-4 w-full bg-muted rounded-md" />
                    <View className="h-4 w-full bg-muted rounded-md" />
                    <View className="h-4 w-2/3 bg-muted rounded-md" />
                </View>
                
                {/* Tags Skeleton */}
                <View className="flex-row gap-2">
                    <View className="h-8 w-24 bg-muted rounded-full" />
                    <View className="h-8 w-32 bg-muted rounded-full" />
                    <View className="h-8 w-20 bg-muted rounded-full" />
                </View>
            </View>
        </View>
     );
  }

  const handleAddToCart = () => {
    addToCart({ productId: product.id, quantity: 1 }, {
        onSuccess: () => Alert.alert('Added', 'Item added to your bag'),
        onError: () => Alert.alert('Error', 'Could not add to bag')
    });
  };

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Layer 1: Background Image (50% Height) */}
        <Animated.View 
            entering={FadeIn.duration(800)}
            className="relative w-full h-[50vh]"
        >
            <Image 
                source={{ uri: product.imageUrl }} 
                className="w-full h-full"
                resizeMode="cover"
            />
            {/* Gradient Overlay for text readability if needed, but keeping it clean for now */}
            
            {/* Nav Buttons Overlay */}
            <View className="absolute top-0 left-0 right-0 p-6 pt-12 flex-row justify-between items-center z-10">
                <TouchableOpacity 
                    onPress={() => router.back()}
                    className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full items-center justify-center"
                >
                     <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <View className="flex-row gap-4">
                     <TouchableOpacity 
                         onPress={() => setIsLiked(!isLiked)}
                         className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full items-center justify-center"
                     >
                        <Heart size={20} color={isLiked ? "#ef4444" : "#000"} fill={isLiked ? "#ef4444" : "transparent"} />
                     </TouchableOpacity>
                     <TouchableOpacity 
                         className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full items-center justify-center"
                     >
                        <Share2 size={20} color="#000" />
                     </TouchableOpacity>
                </View>
            </View>
        </Animated.View>

        {/* Layer 2: Floating Content Sheet */}
        {/* Negative top margin to overlap the image */}
        <Animated.View 
            entering={SlideInDown.duration(400)}
            className="-mt-8 bg-background rounded-t-3xl px-6 pt-8 min-h-[500px] shadow-2xl"
        >
            <View className="w-12 h-1 bg-muted rounded-full self-center mb-6" />
            
            <View className="flex-row justify-between items-start mb-4">
                 <View className="flex-1 mr-4">
                    <Text variant="display" className="text-primary mb-2 text-3xl leading-tight">{product.name}</Text>
                    <Text variant="body" className="text-muted-foreground uppercase tracking-wider">{product.categoryId || 'Collection'}</Text>
                 </View>
                 <Text variant="display" className="text-primary text-2xl">${product.price.toFixed(2)}</Text>
            </View>

            <View className="my-6">
                <Text variant="body" className="text-muted-foreground leading-7 text-lg">
                    {product.description || 'Premium quality materials met with exceptional craftsmanship. Designed for the modern aesthetic.'}
                </Text>
            </View>

            {/* Static Info Grid */}
            <Animated.View className="mb-8">
                <Text variant="body" weight="bold" className="mb-4">Details</Text>
                <View className="flex-row flex-wrap gap-2">
                    {['Sustainable', 'Premium Cotton', 'Handmade'].map((tag) => (
                        <View key={tag} className="px-4 py-2 bg-secondary rounded-full">
                            <Text variant="small" weight="medium">{tag}</Text>
                        </View>
                    ))}
                </View>
            </Animated.View>
        </Animated.View>

      </ScrollView>

      {/* Layer 3: Foreground Action (Sticky) */}
      <View className="absolute bottom-8 left-6 right-6">
         <Button 
            onPress={handleAddToCart} 
            loading={isAddingToCart}
            className="w-full h-16 rounded-full shadow-lg bg-primary flex-row items-center justify-center gap-3"
         >
             <Text weight="bold" className="text-white text-lg">Add to Bag</Text>
             <ShoppingBag size={20} color="#FFF" />
         </Button>
      </View>
    </View>
  );
}
