import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { tokenCache, CLERK_PUBLISHABLE_KEY } from '@/services/clerk';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { WishlistProvider } from '@/context/wishlist-context';
import '../global.css';

export default function RootLayout() {
  // Creating the QueryClient inside useState ensures it's stable across renders
  // and persists correctly during Fast Refresh.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 30, // 30 seconds
            refetchOnWindowFocus: true,
          },
        },
      })
  );

  console.log("------------------------");
  console.log("MOBILE APP ENV DEBUG");
  console.log("API URL:", process.env.EXPO_PUBLIC_API_URL);
  console.log("CLERK KEY:", process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ? "Set" : "Not Set");
  console.log("------------------------");

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY!} tokenCache={tokenCache}>
          <WishlistProvider>
            <ClerkLoaded>
              <QueryClientProvider client={queryClient}>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                  <Stack.Screen name="(app)" options={{ headerShown: false }} />
                </Stack>
              </QueryClientProvider>
            </ClerkLoaded>
          </WishlistProvider>
        </ClerkProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
