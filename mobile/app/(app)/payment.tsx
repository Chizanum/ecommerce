import React, { useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useCreateOrder } from '@/hooks/api/use-orders';
import { OrderItem, ShippingAddress } from '@/types/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { ChevronLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { url, reference, items, shippingAddress, totalAmount } = params;
  
  const { mutate: createOrder } = useCreateOrder();
  const [isProcessing, setIsProcessing] = useState(false);

  // Parse JSON params back to objects
  const parsedItems: OrderItem[] = typeof items === 'string' ? JSON.parse(items) : [];
  const parsedAddress: ShippingAddress = typeof shippingAddress === 'string' ? JSON.parse(shippingAddress) : null;
  const parsedTotal = typeof totalAmount === 'string' ? parseFloat(totalAmount) : 0;

  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    const { url } = navState;

    // TODO: Verify this matches the backend callback URL or a success structure
    if (url.includes('payment/callback') || url.includes('checkout.paystack.com/close')) {
      // Assuming success if we hit the callback URL (backend webhook actually validates payment)
      // Ideally we should verify with backend here, but for now we trust the redirect + webhook
      completeOrder();
    }
  };

  const completeOrder = () => {
    if (isProcessing) return;
    setIsProcessing(true);

    createOrder({
      items: parsedItems,
      shippingAddress: parsedAddress,
      totalPrice: parsedTotal,
      paymentReference: reference as string,
    }, {
      onSuccess: () => {
        setIsProcessing(false);
         Alert.alert(
          'Payment Successful',
          'Your order has been placed successfully!',
          [
            { text: 'OK', onPress: () => router.replace('/orders') } // Or Home '/'
          ]
        );
      },
      onError: (error: any) => {
        setIsProcessing(false);
        Alert.alert('Order Creation Failed', error.message || 'Payment was successful but order creation failed. Please contact support.');
        router.back();
      }
    });
  };

  if (!url) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text>Invalid Payment URL</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      
       <View className="flex-row items-center px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 mr-2">
          <ChevronLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text variant="h3" weight="bold">Secure Payment</Text>
      </View>

      {isProcessing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#000" />
          <Text className="mt-4">Processing Order...</Text>
        </View>
      ) : (
        <WebView
          source={{ uri: url as string }}
          style={{ flex: 1 }}
          onNavigationStateChange={handleNavigationStateChange}
          startInLoadingState
          renderLoading={() => (
            <View className="absolute inset-0 items-center justify-center bg-white">
              <ActivityIndicator size="large" color="#000" />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
