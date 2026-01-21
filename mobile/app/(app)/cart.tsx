import React, { useState } from 'react';
import { View, Image, ScrollView, Dimensions } from 'react-native';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withSpring, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { Trash2, Plus, Minus, ShoppingBag, Heart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCart, useUpdateCartItem, useRemoveFromCart, useCartCount } from '@/hooks/api/use-cart';
import { useCreateOrder } from '@/hooks/api/use-orders';
import { useAddresses } from '@/hooks/api/use-user';
import { paymentService } from '@/services/payment';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useWishlist } from '@/context/wishlist-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ScalePressable } from '@/components/ui/scale-pressable';
import { Alert } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Swipeable Cart Item Component
function SwipeableCartItem({ item, onUpdateQuantity, onRemove, onAddToWishlist }: any) {
  const translateX = useSharedValue(0);
  const SWIPE_THRESHOLD = -100;

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // Allow swiping left (negative) to open, right (positive) to close
      const newValue = event.translationX;

      // Constrain: can't swipe right past 0, can't swipe left past -160
      if (newValue <= 0 && newValue >= -160) {
        translateX.value = newValue;
      } else if (newValue > 0) {
        translateX.value = 0; // Don't allow swiping right past closed position
      } else if (newValue < -160) {
        translateX.value = -160; // Don't allow swiping left past fully open
      }
    })
    .onEnd(() => {
      // Snap to open or closed position with smooth spring
      if (translateX.value < SWIPE_THRESHOLD) {
        translateX.value = withSpring(-160, {
          damping: 20,
          stiffness: 90,
        }); // Show buttons
      } else {
        translateX.value = withSpring(0, {
          damping: 20,
          stiffness: 90,
        }); // Close
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Animate button container width and opacity based on swipe progress
  const buttonAnimatedStyle = useAnimatedStyle(() => {
    const progress = Math.abs(translateX.value) / 160; // 0 to 1
    return {
      width: Math.abs(translateX.value),
      opacity: progress,
    };
  });

  const handleRemove = () => {
    translateX.value = withSpring(0);
    onRemove(item.productId);
  };

  const handleAddToWishlist = () => {
    translateX.value = withSpring(0);
    if (item.product) {
      onAddToWishlist(item.product);
      Alert.alert('Added to Wishlist', `${item.product.name} added to your wishlist`);
    }
  };

  return (
    <View className="relative overflow-hidden rounded-[24px]">
      {/* Action Buttons - Animated to grow with swipe */}
      <Animated.View
        style={buttonAnimatedStyle}
        className="absolute right-0 top-0 bottom-0 flex-row items-center"
      >
        <View className="flex-1 flex-row h-full">
          {/* Wishlist Button */}
          <ScalePressable
            onPress={handleAddToWishlist}
            className="flex-1 bg-blue-500 items-center justify-center"
            scale={0.95}
          >
            <Heart size={24} color="#FFF" />
            <Text className="text-white text-xs mt-1 font-medium">Wishlist</Text>
          </ScalePressable>

          {/* Remove Button */}
          <ScalePressable
            onPress={handleRemove}
            className="flex-1 bg-red-500 items-center justify-center"
            scale={0.95}
          >
            <Trash2 size={24} color="#FFF" />
            <Text className="text-white text-xs mt-1 font-medium">Remove</Text>
          </ScalePressable>
        </View>
      </Animated.View>

      {/* Swipeable Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          <View className="bg-white rounded-[24px] overflow-hidden shadow-lg">
            <View className="flex-row h-64">
              {/* Left: Product Image - Disconnected with Full Rounded Corners */}
              {/* Left: Product Image - Disconnected with Full Rounded Corners */}
              <View className="w-48 p-3">

                <View className="flex-1 relative rounded-2xl overflow-hidden">
                  <LinearGradient
                    colors={['#F3F4F6', '#D1D5DB']} // Darker: Gray-100 center to Gray-300 edge
                    start={{ x: 0.5, y: 0.5 }}
                    end={{ x: 1, y: 1 }}
                    style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Image
                      source={{ uri: item.product?.imageUrl }}
                      className="w-full h-full"
                      resizeMode="contain"
                    />
                  </LinearGradient>
                </View>
              </View>

              {/* Right: Product Details */}
              <View className="flex-1 p-4 justify-between">
                <View>
                  {/* Product Name & Brand */}
                  <Text className="text-base font-medium text-black mb-1">
                    {item.product?.name || 'Product Name'}
                  </Text>
                  <Text className="text-xs text-gray-500 mb-3">
                    {item.product?.categoryId || 'Brand'}
                  </Text>

                  {/* Color Selector - Dropdown Style */}
                  <View className="mb-2">
                    <ScalePressable
                      className="flex-row items-center justify-between px-3 py-2 border border-gray-300 rounded-full"
                      scale={0.98}
                    >
                      <View className="flex-row items-center gap-2">
                        <View className="w-4 h-4 rounded-full bg-green-600" />
                        <Text className="text-xs text-gray-700">Green</Text>
                      </View>
                      <Text className="text-gray-400">▼</Text>
                    </ScalePressable>
                  </View>

                  {/* Size Selector - Dropdown Style */}
                  <View className="mb-3">
                    <ScalePressable
                      className="flex-row items-center justify-between px-3 py-2 border border-gray-300 rounded-full"
                      scale={0.98}
                    >
                      <Text className="text-xs text-gray-700">Size: L</Text>
                      <Text className="text-gray-400">▼</Text>
                    </ScalePressable>
                  </View>
                </View>

                {/* Bottom Section: Quantity Controls and Price */}
                <View>
                  {/* Quantity Controls */}
                  <View className="flex-row items-center gap-2 mb-2">
                    <ScalePressable
                      onPress={() => onUpdateQuantity(item.productId, item.quantity, -1)}
                      className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                      scale={0.96}
                    >
                      <Minus size={14} color="#000" strokeWidth={2.5} />
                    </ScalePressable>

                    <Text className="text-sm font-semibold text-black min-w-[20px] text-center">
                      {item.quantity}
                    </Text>

                    <ScalePressable
                      onPress={() => onUpdateQuantity(item.productId, item.quantity, 1)}
                      className="w-8 h-8 rounded-full bg-black items-center justify-center"
                      scale={0.96}
                    >
                      <Plus size={14} color="#FFF" strokeWidth={2.5} />
                    </ScalePressable>
                  </View>

                  {/* Price - On Its Own Line */}
                  <Text className="text-lg font-bold text-black">
                    ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default function CartScreen() {
  const router = useRouter();
  const { data: cart, isLoading } = useCart();
  const { data: addresses } = useAddresses();
  const { mutate: updateQuantity } = useUpdateCartItem();
  const { mutate: removeItem } = useRemoveFromCart();
  const { mutate: createOrder, isPending: isCreatingOrder } = useCreateOrder();
  const itemCount = useCartCount();
  const { getToken } = useAuth();
  const { user } = useUser();
  const { addToWishlist } = useWishlist();
  const [isInitializing, setIsInitializing] = useState(false);

  const handleUpdateQuantity = (productId: string, currentQuantity: number, delta: number) => {
    const newQuantity = currentQuantity + delta;
    if (newQuantity <= 0) {
      removeItem(productId);
    } else {
      updateQuantity({ productId, quantity: newQuantity });
    }
  };

  const handleCheckout = async () => {
    if (!cart || cart.items.length === 0) return;
    setIsInitializing(true);

    try {
      const token = await getToken();
      if (!token) {
        Alert.alert('Error', 'You must be logged in to checkout');
        setIsInitializing(false);
        return;
      }

      const defaultAddress = addresses?.find(a => a.isDefault) || addresses?.[0];

      const shippingAddress = defaultAddress ? {
        fullName: defaultAddress.fullName,
        streetAddress: defaultAddress.streetAddress,
        city: defaultAddress.city,
        state: defaultAddress.state,
        zipCode: defaultAddress.zipCode,
        country: defaultAddress.country,
        phoneNumber: defaultAddress.phoneNumber,
      } : {
        fullName: 'John Doe',
        streetAddress: '123 E-commerce Ave',
        city: 'Tech City',
        state: 'Innovation State',
        zipCode: '12345',
        country: 'Shopland',
        phoneNumber: '+1234567890',
      };

      const orderItems = cart.items.map(item => ({
        productId: item.productId,
        name: item.product?.name || 'Unknown Product',
        quantity: item.quantity,
        price: item.product?.price || 0,
        image: item.product?.imageUrl || '',
      }));

      const totalAmount = cart.totalAmount + (cart.totalAmount >= 100 ? 0 : 10);

      const userEmail = user?.primaryEmailAddress?.emailAddress ||
        shippingAddress.fullName.replace(/\s+/g, '.').toLowerCase() + "@example.com";

      const { authorization_url, reference } = await paymentService.initialize(
        token,
        userEmail,
        totalAmount
      );

      setIsInitializing(false);

      router.push({
        pathname: '/payment',
        params: {
          url: authorization_url,
          reference,
          items: JSON.stringify(orderItems),
          shippingAddress: JSON.stringify(shippingAddress),
          totalAmount: totalAmount.toString()
        }
      });

    } catch (error: any) {
      setIsInitializing(false);
      Alert.alert('Checkout Failed', error.message || 'Could not initialize payment');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <Text variant="body">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Stack.Screen options={{ headerShown: false }} />
        <View className="flex-1 items-center justify-center p-12">
          <ShoppingBag size={64} color="#e4e4e7" />
          <Text variant="display" className="text-primary text-2xl mt-6">Your bag is empty</Text>
          <Text variant="body" className="text-muted-foreground text-center mt-2">
            Looks like you haven't added any products yet.
          </Text>
          <Button
            variant="primary"
            size="lg"
            label="Continue Shopping"
            onPress={() => router.push('/products')}
            className="w-full h-14 rounded-full mt-8"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Animated.View entering={FadeInUp.duration(400)}>

          {/* Cart Items - Swipeable Horizontal Card Layout */}
          <View className="px-6 pt-6 gap-4">
            {cart.items.map((item) => (
              <SwipeableCartItem
                key={item.productId}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={removeItem}
                onAddToWishlist={addToWishlist}
              />
            ))}
          </View>

          {/* Order Summary - Dark Container with CTA */}
          <View className="px-6 mt-8 mb-6">
            <View className="bg-black rounded-[32px] p-6">
              {/* Summary Info */}
              <View className="flex-row justify-between items-center mb-4">
                <View>
                  <Text className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                    Total Items
                  </Text>
                  <Text className="text-2xl font-bold text-white">
                    {itemCount}
                  </Text>
                </View>

                <View className="items-end">
                  <Text className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                    Total Price
                  </Text>
                  <Text className="text-2xl font-bold text-white">
                    ${cart.totalAmount.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* CTA Button */}
              <ScalePressable
                onPress={handleCheckout}
                disabled={isInitializing}
                className="bg-white rounded-full py-5 items-center"
                scale={0.96}
              >
                <Text className="text-lg font-bold text-black">
                  {isInitializing ? 'Processing...' : 'Make an order'}
                </Text>
              </ScalePressable>
            </View>
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
