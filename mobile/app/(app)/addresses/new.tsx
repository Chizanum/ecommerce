import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { ChevronLeft, Info } from 'lucide-react-native';
import { useAddAddress } from '@/hooks/api/use-user';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function NewAddressScreen() {
  const router = useRouter();
  const { mutate: addAddress, isPending } = useAddAddress();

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

  const handleSubmit = () => {
    // Basic validation
    if (!form.label || !form.fullName || !form.streetAddress || !form.city || !form.state || !form.zipCode || !form.country || !form.phoneNumber) {
      return;
    }

    addAddress(form, {
      onSuccess: () => {
        router.back();
      }
    });
  };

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
        <Text variant="h3" weight="bold">New Address</Text>
        <View className="w-10" />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
          <View className="space-y-6 pb-10">
            <View>
              <Text weight="semibold" className="mb-2 ml-1">Label (e.g. Home, Office)</Text>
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
              label="Save Address"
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
