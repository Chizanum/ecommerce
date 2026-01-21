import React from 'react';
import { View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { useUser, useAuth } from '@clerk/clerk-expo';
import { 
  User as UserIcon, 
  MapPin, 
  ShoppingBag, 
  ChevronRight, 
  Settings, 
  LogOut, 
  CreditCard,
  ChevronLeft,
  ShieldCheck,
  Bell
} from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useOrders } from '@/hooks/api/use-orders';
import { useAddresses } from '@/hooks/api/use-user';

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const { data: orders } = useOrders();
  const { data: addresses } = useAddresses();

  const menuItems = [
    {
      icon: ShoppingBag,
      label: 'My Orders',
      subtitle: `${orders?.length || 0} orders pending`,
      onPress: () => router.push('/orders'),
      color: 'bg-blue-50 text-blue-600'
    },
    {
      icon: MapPin,
      label: 'Shipping Addresses',
      subtitle: `${addresses?.length || 0} saved addresses`,
      onPress: () => router.push('/addresses'),
      color: 'bg-orange-50 text-orange-600'
    },
    {
      icon: CreditCard,
      label: 'Payment Methods',
      subtitle: 'Add a card for fast checkout',
      onPress: () => {},
      color: 'bg-purple-50 text-purple-600'
    },
    {
      icon: Bell,
      label: 'Notifications',
      subtitle: 'Manage your alerts',
      onPress: () => {},
      color: 'bg-green-50 text-green-600'
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="h-10 w-10 items-center justify-center rounded-full bg-gray-50"
        >
          <ChevronLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text variant="h3" weight="bold">Profile</Text>
        <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-full bg-gray-50">
          <Settings size={22} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* User Info */}
        <View className="items-center py-8 bg-white border-b border-gray-100 mb-6">
          <View className="relative">
            <Image 
              source={{ uri: user?.imageUrl }} 
              className="w-24 h-24 rounded-full border-4 border-gray-50"
            />
            <View className="absolute bottom-0 right-0 bg-primary p-2 rounded-full border-2 border-white">
              <ShieldCheck size={14} color="#FFF" />
            </View>
          </View>
          <Text variant="h2" weight="bold" className="mt-4">{user?.fullName}</Text>
          <Text variant="body" className="text-gray-500">{user?.primaryEmailAddress?.emailAddress}</Text>
        </View>

        {/* Menu Items */}
        <View className="px-6 space-y-4">
          <Text variant="small" weight="bold" className="text-gray-400 uppercase tracking-widest ml-1 mb-2">Account Settings</Text>
          
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const [bgColor, textColor] = item.color.split(' ');
            return (
              <TouchableOpacity 
                key={index}
                onPress={item.onPress}
                className="flex-row items-center p-4 bg-white rounded-2xl shadow-sm mb-3"
              >
                <View className={`p-3 rounded-xl ${bgColor} mr-4`}>
                  <Icon size={22} className={textColor} />
                </View>
                <View className="flex-1">
                  <Text weight="bold" className="text-gray-900">{item.label}</Text>
                  <Text variant="small" className="text-gray-500">{item.subtitle}</Text>
                </View>
                <ChevronRight size={20} color="#cbd5e1" />
              </TouchableOpacity>
            );
          })}

          <Text variant="small" weight="bold" className="text-gray-400 uppercase tracking-widest ml-1 mt-6 mb-2">More</Text>
          
          <TouchableOpacity 
            onPress={() => signOut()}
            className="flex-row items-center p-4 bg-white rounded-2xl shadow-sm mb-10"
          >
            <View className="p-3 rounded-xl bg-red-50 mr-4">
              <LogOut size={22} color="#ef4444" />
            </View>
            <View className="flex-1">
              <Text weight="bold" className="text-red-500">Sign Out</Text>
              <Text variant="small" className="text-gray-500">Log out of your account</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
