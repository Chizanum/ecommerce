import React from 'react';
import { View, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { 
  ChevronLeft, 
  Plus, 
  MapPin, 
  Trash2, 
  Edit2, 
  CheckCircle2 
} from 'lucide-react-native';
import { useAddresses, useDeleteAddress, useUpdateAddress } from '@/hooks/api/use-user';
import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Address } from '@/types/api';

export default function AddressesScreen() {
  const router = useRouter();
  const { data: addresses, isLoading } = useAddresses();
  const { mutate: deleteAddress } = useDeleteAddress();
  const { mutate: updateAddress } = useUpdateAddress();

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => deleteAddress(id) 
        }
      ]
    );
  };

  const handleSetDefault = (id: string) => {
    updateAddress({ id, address: { isDefault: true } });
  };

  const renderAddress = ({ item }: { item: Address }) => (
    <Card className={`p-4 mb-4 bg-white border-0 shadow-sm rounded-2xl ${item.isDefault ? 'border-2 border-primary/20' : ''}`}>
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-row items-center">
          <View className="bg-gray-100 p-2 rounded-lg mr-3">
            <MapPin size={18} color="#64748b" />
          </View>
          <View>
            <Text weight="bold" className="text-gray-900">{item.label}</Text>
            {item.isDefault && (
              <Badge label="Default" variant="primary" className="mt-1 h-5" />
            )}
          </View>
        </View>
        <View className="flex-row">
          <TouchableOpacity 
            onPress={() => router.push(`/addresses/${item._id}`)} 
            className="p-2 mr-1"
          >
            <Edit2 size={16} color="#64748b" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => handleDelete(item._id)}
            className="p-2"
          >
            <Trash2 size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <Text className="text-gray-700 leading-5">{item.fullName}</Text>
      <Text className="text-gray-500 leading-5">{item.streetAddress}</Text>
      <Text className="text-gray-500 leading-5">
        {item.city}, {item.state}
      </Text>
      <Text className="text-gray-500 leading-5 mt-2">{item.phoneNumber}</Text>

      {!item.isDefault && (
        <TouchableOpacity 
          onPress={() => handleSetDefault(item._id)}
          className="mt-4 pt-4 border-t border-gray-50 flex-row items-center"
        >
          <CheckCircle2 size={16} color="#3b82f6" className="mr-2" />
          <Text variant="small" weight="semibold" className="text-primary">Set as Default</Text>
        </TouchableOpacity>
      )}
    </Card>
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="px-6 py-4 flex-row items-center bg-white">
          <Skeleton className="w-10 h-10 rounded-full mr-4" />
          <Skeleton className="h-8 w-40" />
        </View>
        <View className="p-6 space-y-4">
          {[1, 2].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
        </View>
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
        <Text variant="h3" weight="bold">Addresses</Text>
        <TouchableOpacity 
          onPress={() => router.push('/addresses/new')}
          className="h-10 w-10 items-center justify-center rounded-full bg-primary"
        >
          <Plus size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={addresses}
        keyExtractor={(item) => item._id}
        renderItem={renderAddress}
        contentContainerStyle={{ padding: 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center pt-20">
            <View className="bg-white p-10 rounded-full shadow-sm mb-6">
              <MapPin size={64} color="#e5e7eb" />
            </View>
            <Text variant="h2">No addresses</Text>
            <Text className="text-gray-500 text-center mt-2 px-10">
              Save your shipping addresses for a faster checkout experience.
            </Text>
            <Button 
              label="Add New Address"
              onPress={() => router.push('/addresses/new')}
              className="mt-8 px-8"
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}
