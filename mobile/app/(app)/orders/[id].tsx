import React from 'react';
import { View, ScrollView, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ChevronLeft, Package, Clock, Truck, CheckCircle, MapPin, CreditCard, ShoppingBag } from 'lucide-react-native';
import { useOrder } from '@/hooks/api/use-orders';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cn';

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: order, isLoading, refetch } = useOrder(id);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'Pending':
        return { label: 'Processing', variant: 'warning' as const, icon: Package, step: 1 };
      case 'Shipped':
        return { label: 'In Transit', variant: 'primary' as const, icon: Truck, step: 2 };
      case 'Delivered':
        return { label: 'Delivered', variant: 'success' as const, icon: CheckCircle, step: 3 };
      case 'Cancelled':
        return { label: 'Cancelled', variant: 'destructive' as const, icon: CheckCircle, step: -1 };
      default:
        return { label: status, variant: 'secondary' as const, icon: Package, step: 0 };
    }
  };

  if (isLoading || !order) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <Stack.Screen options={{ title: 'Order Details', headerShown: false }} />
        <View className="px-6 py-4 flex-row items-center border-b border-gray-100 bg-white">
          <Skeleton className="w-10 h-10 rounded-full mr-4" />
          <Skeleton className="h-8 w-40" />
        </View>
        <ScrollView className="p-6 space-y-6">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const status = getStatusConfig(order.status);
  const StatusIcon = status.icon;

  const steps = [
    { label: 'Placed', icon: Clock },
    { label: 'Processing', icon: Package },
    { label: 'Shipped', icon: Truck },
    { label: 'Delivered', icon: CheckCircle },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="h-10 w-10 items-center justify-center rounded-full bg-gray-50"
        >
          <ChevronLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text variant="h3" weight="bold">Order Details</Text>
        <View className="w-10" />
      </View>

      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
      >
        {/* Status Header */}
        <Card className="mb-6 border-0 shadow-sm bg-white p-6 rounded-3xl">
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text variant="small" className="text-gray-500 mb-1">Order ID</Text>
              <Text weight="bold" className="text-lg">#{order.id?.slice(-8).toUpperCase()}</Text>
            </View>
            <Badge label={status.label} variant={status.variant} />
          </View>

          {/* Progress Tracker */}
          {status.step !== -1 && (
            <View className="flex-row justify-between items-center relative py-2">
              <View className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-100 -translate-y-1/2 mx-8" />
              {steps.map((step, index) => {
                const isActive = index <= status.step;
                const Icon = step.icon;
                return (
                  <View key={step.label} className="items-center z-10">
                    <View className={cn(
                      "w-10 h-10 rounded-full items-center justify-center border-4 border-gray-50",
                      isActive ? "bg-primary" : "bg-gray-200"
                    )}>
                      <Icon size={16} color={isActive ? "#FFF" : "#9ca3af"} />
                    </View>
                    <Text variant="small" className={cn("mt-2", isActive ? "text-primary font-semibold" : "text-gray-400")}>
                      {step.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </Card>

        {/* Order Items */}
        <Text weight="bold" className="text-xl mb-4 ml-1">Order Items</Text>
        {order.items.map((item, index) => (
          <Card key={`${item.productId}-${index}`} className="mb-4 p-4 border-0 shadow-sm bg-white rounded-2xl flex-row items-center">
            <Image 
              source={{ uri: item.image }} 
              className="w-20 h-20 rounded-xl bg-gray-50"
              resizeMode="cover"
            />
            <View className="flex-1 ml-4">
              <Text weight="bold" numberOfLines={1}>{item.name}</Text>
              <Text variant="small" className="text-gray-500 mt-1">Qty: {item.quantity}</Text>
              <Text weight="semibold" className="text-primary mt-1">${item.price.toFixed(2)}</Text>
            </View>
          </Card>
        ))}

        {/* Delivery Address */}
        <Text weight="bold" className="text-xl mt-4 mb-4 ml-1">Delivery Address</Text>
        <Card className="mb-6 p-6 border-0 shadow-sm bg-white rounded-3xl">
          <View className="flex-row items-start">
            <View className="p-3 bg-blue-50 rounded-2xl mr-4">
              <MapPin size={24} color="#3b82f6" />
            </View>
            <View className="flex-1">
              <Text weight="bold" className="text-lg mb-1">{order.shippingAddress.fullName}</Text>
              <Text className="text-gray-600 leading-5">
                {order.shippingAddress.streetAddress}{'\n'}
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}{'\n'}
                {order.shippingAddress.country}
              </Text>
              <Text className="text-gray-500 mt-2 font-medium">{order.shippingAddress.phoneNumber}</Text>
            </View>
          </View>
        </Card>

        {/* Payment Summary */}
        <Text weight="bold" className="text-xl mb-4 ml-1">Payment Summary</Text>
        <Card className="p-6 border-0 shadow-sm bg-white rounded-3xl">
          <View className="flex-row justify-between mb-3">
            <Text className="text-gray-500">Subtotal</Text>
            <Text weight="semibold">${order.totalPrice.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between mb-3">
            <Text className="text-gray-500">Shipping</Text>
            <Text weight="semibold" className="text-green-600">Free</Text>
          </View>
          <View className="h-[1px] bg-gray-100 my-3" />
          <View className="flex-row justify-between items-center">
            <Text weight="bold" className="text-lg">Total Amount</Text>
            <Text weight="bold" className="text-2xl text-primary">${order.totalPrice.toFixed(2)}</Text>
          </View>
          <View className="mt-6 flex-row items-center bg-gray-50 p-4 rounded-2xl">
            <CreditCard size={20} color="#6b7280" />
            <Text variant="small" className="text-gray-600 ml-3">Paid via Credit Card</Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
