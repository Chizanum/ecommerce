import React from 'react';
import * as WebBrowser from 'expo-web-browser';
import { useOAuth } from '@clerk/clerk-expo';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chrome as Google, Apple } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: 'oauth_google' });
  const { startOAuthFlow: startAppleFlow } = useOAuth({ strategy: 'oauth_apple' });
  const [isLoading, setIsLoading] = React.useState(false);

  const onSelectAuth = async (strategy: 'google' | 'apple') => {
    setIsLoading(true);
    try {
      const startFlow = strategy === 'google' ? startGoogleFlow : startAppleFlow;
      const { createdSessionId, setActive } = await startFlow({
        redirectUrl: Linking.createURL('/dashboard', { scheme: 'myapp' }),
      });

      if (createdSessionId) {
        setActive!({ session: createdSessionId });
      }
    } catch (err) {
      console.error('OAuth error', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-8 pt-20 pb-10 justify-between">
        <View>
          <Text variant="h1" className="text-gray-900">
            Welcome to{"\n"}Ecommerce
          </Text>
          <Text variant="body" className="text-gray-500 mt-4 leading-6">
            Sign in to your account with your preferred social provider.
          </Text>
        </View>

        <View className="space-y-4">
          <Button
            variant="outline"
            size="lg"
            loading={isLoading}
            onPress={() => onSelectAuth('google')}
            className="space-x-3"
          >
            <Google size={20} color="#000" />
            <Text weight="semibold">Continue with Google</Text>
          </Button>

          <Button
            variant="primary"
            size="lg"
            loading={isLoading}
            onPress={() => onSelectAuth('apple')}
            className="space-x-3"
          >
            <Apple size={20} color="#FFF" />
            <Text weight="semibold" className="text-white">Continue with Apple</Text>
          </Button>
        </View>

        <View>
          <Text variant="small" className="text-center text-gray-400">
            By continuing, you agree to our Terms and Privacy Policy.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
