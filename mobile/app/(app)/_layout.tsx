import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';
import { Redirect } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { Home, Search, User, Heart } from 'lucide-react-native';
import { TabBarCartIcon } from '@/components/ui/tab-bar-cart-icon';

export default function AppLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          position: 'absolute',
          bottom: 30,
          width: '80%',
          marginLeft: '10%',
          height: 65,
          borderRadius: 35,
          backgroundColor: '#000000',
          borderTopWidth: 0,
          paddingBottom: 0,
          paddingTop: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 5,
          },
          shadowOpacity: 0.3,
          shadowRadius: 5,
        },
        tabBarItemStyle: {
          height: 65,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 15,
        },
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home',
          tabBarIcon: ({ color }) => <Home size={24} color={color} strokeWidth={2} />,
        }} 
      />
      <Tabs.Screen 
        name="products" 
        options={{ 
          title: 'Shop',
          tabBarIcon: ({ color }) => <Search size={24} color={color} strokeWidth={2} />,
        }} 
      />
      <Tabs.Screen 
        name="cart" 
        options={{ 
          title: 'Cart',
          tabBarIcon: ({ color }) => <TabBarCartIcon color={color} />,
        }} 
      />
      <Tabs.Screen 
        name="wishlist" 
        options={{ 
          title: 'Wishlist',
          tabBarIcon: ({ color }) => <Heart size={24} color={color} strokeWidth={2} />,
        }} 
      />
      <Tabs.Screen 
        name="orders" 
        options={{ 
          title: 'Orders',
          href: null,
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: 'Account',
          tabBarIcon: ({ color }) => <User size={24} color={color} strokeWidth={2} />,
        }} 
      />

      {/* Hidden Routes */}
      <Tabs.Screen 
        name="products/[id]" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
      <Tabs.Screen 
        name="category/[id]" 
        options={{ 
          href: null,
          // We DO NOT set display: 'none' here because we want the bottom bar to persist
        }} 
      />
      <Tabs.Screen 
        name="orders/[id]" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
      <Tabs.Screen 
        name="addresses/index" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
      <Tabs.Screen 
        name="addresses/new" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
      <Tabs.Screen 
        name="addresses/[id]" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
      <Tabs.Screen 
        name="payment" 
        options={{ 
          href: null,
          tabBarStyle: { display: 'none' },
        }} 
      />
    </Tabs>
  );
}
