// Orders Screen
import React from 'react';
import { View, FlatList, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { ChevronLeft, Package, Clock, Truck, CheckCircle, ChevronRight, ShoppingBag } from 'lucide-react-native';
import { useOrders } from '@/hooks/api/use-orders';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Order } from '@/types/api';
import { cn } from '@/utils/cn';

export default function OrdersScreen() {
  const router = useRouter();
  const { data: orders, isLoading, refetch } = useOrders();

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending_payment':
        return { label: 'Pending Payment', variant: 'warning' as const, icon: Clock };
      case 'Pending':
        return { label: 'Processing', variant: 'warning' as const, icon: Clock };
      case 'shipped':
        return { label: 'In Transit', variant: 'primary' as const, icon: Truck };
      case 'delivered':
        return { label: 'Delivered', variant: 'success' as const, icon: CheckCircle };
      case 'Cancelled':
        return { label: 'Cancelled', variant: 'destructive' as const, icon: CheckCircle };
      default:
        return { label: status, variant: 'secondary' as const, icon: Package };
    }
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const status = getStatusConfig(item.status);
    const StatusIcon = status.icon;

    return (
      <Card className="mb-4 overflow-hidden border-0 shadow-sm bg-white rounded-2xl">
        <View className="p-4 border-b border-gray-50 flex-row justify-between items-center">
          <View className="flex-row items-center">
            <View className={cn("p-2 rounded-full mr-3", 
              item.status === 'Delivered' ? 'bg-green-50' : 
              item.status === 'Pending' ? 'bg-orange-50' : 'bg-blue-50'
            )}>
              <StatusIcon size={18} color={
                item.status === 'Delivered' ? '#10b981' : 
                item.status === 'Pending' ? '#f97316' : '#3b82f6'
              } />
            </View>
            <View>
              <Text weight="bold">Order #{item.id?.slice(-6).toUpperCase() || '......'}</Text>
              <Text variant="small" className="text-gray-500">
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <Badge label={status.label} variant={status.variant} />
        </View>

        <View className="p-4">
          <View className="flex-row justify-between mb-4">
            <View>
              <Text variant="small" className="text-gray-500 mb-1">Items</Text>
              <Text weight="medium">
                {item.items.length} {item.items.length === 1 ? 'item' : 'items'}
              </Text>
            </View>
            <View className="items-end">
              <Text variant="small" className="text-gray-500 mb-1">Total Amount</Text>
              <Text weight="bold" className="text-primary text-lg">
                ${item.totalPrice.toFixed(2)}
              </Text>
            </View>
          </View>
          
          <Button 
            variant="secondary" 
            size="sm" 
            className="rounded-xl border border-gray-100"
            onPress={() => router.push(`/(app)/orders/${item.id}`)}
          >
            <Text variant="small" weight="semibold">View Details</Text>
            <ChevronRight size={16} color="#000" className="ml-2" />
          </Button>
        </View>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="px-6 py-4 flex-row items-center border-b border-gray-100 bg-white">
          <Skeleton className="w-10 h-10 rounded-full mr-4" />
          <Skeleton className="h-8 w-32" />
        </View>
        <ScrollView className="px-6 space-y-4 pt-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
        </ScrollView>
      </SafeAreaView>
    );
  }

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
        <Text variant="h3" weight="bold">Order History</Text>
        <View className="w-10" />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center pt-20 space-y-6">
            <View className="bg-white p-10 rounded-full shadow-sm">
              <Package size={64} color="#e5e7eb" />
            </View>
            <View className="items-center">
              <Text variant="h2" className="text-gray-900">No orders yet</Text>
              <Text variant="body" className="text-gray-500 text-center mt-2 leading-6 px-10">
                You haven't placed any orders yet. Start shopping to build your history!
              </Text>
            </View>
            <Button 
              variant="primary"
              label="Start Shopping"
              onPress={() => router.push('/products')}
              className="px-8 mt-4"
            >
              <ShoppingBag size={20} color="#FFF" className="ml-2" />
            </Button>
          </View>
        }
      />
    </SafeAreaView>
  );
}
