import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Info, Trash2 } from 'lucide-react-native';
import { useAddresses, useUpdateAddress, useDeleteAddress } from '@/hooks/api/use-user';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditAddressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: addresses, isLoading } = useAddresses();
  const { mutate: updateAddress, isPending } = useUpdateAddress();
  const { mutate: deleteAddress } = useDeleteAddress();

  const [form, setForm] = useState({
    label: '',
    fullName: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phoneNumber: '',
    isDefault: false
  });

  const address = addresses?.find(a => a._id === id);

  useEffect(() => {
    if (address) {
      setForm({
        label: address.label,
        fullName: address.fullName,
        streetAddress: address.streetAddress,
        city: address.city,
        state: address.state,
        zipCode: address.zipCode || '',
        country: address.country || '',
        phoneNumber: address.phoneNumber,
        isDefault: address.isDefault
      });
    }
  }, [address]);

  const handleSubmit = () => {
    if (!form.label || !form.fullName || !form.streetAddress || !form.city || !form.state || !form.zipCode || !form.country || !form.phoneNumber) {
      return;
    }

    updateAddress({ id, address: form }, {
      onSuccess: () => {
        router.back();
      }
    });
  };

  const handleDelete = () => {
    deleteAddress(id, {
      onSuccess: () => {
        router.back();
      }
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="px-6 py-4 flex-row items-center border-b border-gray-100">
          <Skeleton className="w-10 h-10 rounded-full mr-4" />
          <Skeleton className="h-8 w-40" />
        </View>
        <ScrollView className="p-6 space-y-6">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="h-10 w-10 items-center justify-center rounded-full bg-gray-50"
        >
          <ChevronLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text variant="h3" weight="bold">Edit Address</Text>
        <TouchableOpacity 
          onPress={handleDelete}
          className="h-10 w-10 items-center justify-center rounded-full bg-red-50"
        >
          <Trash2 size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
          <View className="space-y-6 pb-10">
            <View>
              <Text weight="semibold" className="mb-2 ml-1">Label</Text>
              <Input 
                placeholder="Home"
                value={form.label}
                onChangeText={(text) => setForm(prev => ({ ...prev, label: text }))}
              />
            </View>

            <View>
              <Text weight="semibold" className="mb-2 ml-1">Full Name</Text>
              <Input 
                placeholder="John Doe"
                value={form.fullName}
                onChangeText={(text) => setForm(prev => ({ ...prev, fullName: text }))}
              />
            </View>

            <View>
              <Text weight="semibold" className="mb-2 ml-1">Street Address</Text>
              <Input 
                placeholder="123 Shopping St"
                value={form.streetAddress}
                onChangeText={(text) => setForm(prev => ({ ...prev, streetAddress: text }))}
              />
            </View>

            <View className="flex-row space-x-4">
              <View className="flex-1">
                <Text weight="semibold" className="mb-2 ml-1">City</Text>
                <Input 
                  placeholder="New York"
                  value={form.city}
                  onChangeText={(text) => setForm(prev => ({ ...prev, city: text }))}
                />
              </View>
              <View className="flex-1">
                <Text weight="semibold" className="mb-2 ml-1">State</Text>
                <Input 
                  placeholder="NY"
                  value={form.state}
                  onChangeText={(text) => setForm(prev => ({ ...prev, state: text }))}
                />
              </View>
            </View>

            <View className="flex-row space-x-4">
              <View className="flex-1">
                <Text weight="semibold" className="mb-2 ml-1">Zip Code</Text>
                <Input 
                  placeholder="10001"
                  value={form.zipCode}
                  onChangeText={(text) => setForm(prev => ({ ...prev, zipCode: text }))}
                />
              </View>
              <View className="flex-1">
                <Text weight="semibold" className="mb-2 ml-1">Country</Text>
                <Input 
                  placeholder="USA"
                  value={form.country}
                  onChangeText={(text) => setForm(prev => ({ ...prev, country: text }))}
                />
              </View>
            </View>

            <View>
              <Text weight="semibold" className="mb-2 ml-1">Phone Number</Text>
              <Input 
                placeholder="+1 234 567 890"
                keyboardType="phone-pad"
                value={form.phoneNumber}
                onChangeText={(text) => setForm(prev => ({ ...prev, phoneNumber: text }))}
              />
            </View>

            <View className="flex-row items-center justify-between p-4 bg-gray-50 rounded-2xl">
              <View className="flex-row items-center flex-1 pr-4">
                <Info size={20} color="#64748b" className="mr-3" />
                <Text variant="small">Set as default shipping address</Text>
              </View>
              <Switch 
                value={form.isDefault}
                onValueChange={(val) => setForm(prev => ({ ...prev, isDefault: val }))}
                trackColor={{ false: '#e2e8f0', true: '#3b82f6' }}
              />
            </View>

            <Button 
              label="Update Address"
              size="lg"
              className="mt-4"
              onPress={handleSubmit}
              loading={isPending}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
