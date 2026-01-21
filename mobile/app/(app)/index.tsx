import { useAuth, useUser } from '@clerk/clerk-expo';
import { View, ScrollView, TouchableOpacity, Image, Dimensions, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShoppingBag, ArrowRight, Search, Bell, Sparkles } from 'lucide-react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import { useInfiniteProducts } from '@/hooks/api/use-products';
import { useCart, useAddToCart } from '@/hooks/api/use-cart';
import { useWishlist } from '@/context/wishlist-context';
import { ProductCard } from '@/components/ui/product-card';
import { ProductSkeleton } from '@/components/ui/skeleton';
import { ScalePressable } from '@/components/ui/scale-pressable';

import { useHeroConfig, usePromoConfig } from '@/hooks/api/use-config';

export default function HomeScreen() {
  const { user } = useUser();
  const router = useRouter();
  
  // Data for sections
  const { data: heroConfig, isLoading: isLoadingHero } = useHeroConfig();
  const { data: promoConfig, isLoading: isLoadingPromo } = usePromoConfig();
  const { data: newArrivalsData, isLoading: isLoadingNew } = useInfiniteProducts({ limit: 6, sortBy: 'newest' });
  const { data: trendingData, isLoading: isLoadingTrending } = useInfiniteProducts({ limit: 4, sortBy: 'trending' });
  
  const { data: cart } = useCart();
  const { mutate: addToCart } = useAddToCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const newArrivals = newArrivalsData?.pages[0]?.data || [];
  const trendingProducts = trendingData?.pages[0]?.data || [];

  const heroDefaults = {
      title: "The New\nStandard.",
      subtitle: "Elevate your everyday with our latest arrivals.",
      ctaText: "Shop Now",
      imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2940&auto=format&fit=crop'
  };

  const activeHero = heroConfig || heroDefaults;

  const promoDefaults = {
      title: "Summer Sale Ends Soon",
      subtitle: "Limited Offer",
      ctaText: "Explore",
      imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2940&auto=format&fit=crop'
  };

  const activePromo = promoConfig || promoDefaults;

  const renderProductItem = ({ item, index, style }: any) => {
    const cartItem = cart?.items.find((i: any) => i.productId === item.id);
    const isWishlisted = isInWishlist(item.id);
    
    return (
      <Animated.View 
        key={item.id}
        entering={FadeInUp.delay(index * 100).duration(500)}
        style={style}
      >
       <ProductCard 
        product={item} 
        cartQuantity={cartItem?.quantity}
        isWishlisted={isWishlisted}
        onToggleWishlist={(product) => {
          if (isWishlisted) {
            removeFromWishlist(product.id);
          } else {
            addToWishlist(product);
          }
        }}
        onAddToCart={(product) => addToCart({ productId: product.id, quantity: 1 })}
      />
      </Animated.View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="px-6 flex-1 gap-10 pt-4">

          {/* 1. Header Section (Brand + Utility) */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text variant="display" className="text-primary tracking-tight text-2xl">ULTRASHOP</Text>
              <Text variant="body" className="text-muted-foreground text-xs uppercase tracking-widest">Est. 2024</Text>
            </View>
            <View className="flex-row gap-4">
                <ScalePressable onPress={() => router.push('/products')}>
                    <Search size={24} color="#000" />
                </ScalePressable>
                <ScalePressable>
                    <Bell size={24} color="#000" />
                </ScalePressable>
            </View>
          </View>

          {/* 2. Hero Section */}
          <View className="w-full h-[420px] rounded-[32px] overflow-hidden relative shadow-xl bg-black">
            <Image 
              source={{ uri: activeHero.imageUrl }} 
              className="absolute inset-0 w-full h-full opacity-90"
              resizeMode="cover"
            />
            <View className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 to-transparent" />
            
            <View className="absolute bottom-10 left-8 right-8 z-10">
              <View className="flex-row items-center gap-2 mb-2">
                 <View className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-bold uppercase tracking-wider">New Season</Text>
                 </View>
              </View>
              <Text variant="display" className="text-white mb-4 text-4xl leading-tight">
                  {activeHero.title}
              </Text>
              <ScalePressable 
                onPress={() => router.push('/products')}
                className="bg-white px-8 py-4 rounded-full self-start shadow-md flex-row items-center gap-2"
              >
                <Text variant="body" weight="bold" className="text-black">{activeHero.ctaText}</Text>
                <ArrowRight size={18} color="#000" />
              </ScalePressable>
            </View>
          </View>

          {/* 3. Category Shortcuts */}
          <View>
             <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 px-6">
                {['All', 'Footwear', 'Outerwear', 'Accessories', 'Denim'].map((cat, index) => (
                  <ScalePressable 
                    key={index} 
                    onPress={() => router.push(cat === 'All' ? '/products' : `/category/${cat.toLowerCase()}`)}
                    className={`mr-3 px-6 py-3 rounded-full border ${
                        index === 0 
                        ? 'bg-black border-black' 
                        : 'bg-white border-gray-200'
                    }`}
                  >
                     <Text 
                        variant="body" 
                        weight="medium" 
                        className={index === 0 ? 'text-white' : 'text-black'}
                     >
                        {cat}
                     </Text>
                  </ScalePressable>
                ))}
             </ScrollView>
          </View>

          {/* 4. New Arrivals (Horizontal Scroll) */}
          <View className="gap-4">
             <View className="flex-row items-center justify-between">
               <Text variant="h2" weight="bold">New Arrivals</Text>
               <TouchableOpacity onPress={() => router.push('/products')}>
                 <ArrowRight size={24} color="#000" />
               </TouchableOpacity>
             </View>
             
             <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 px-6">
                {isLoadingNew ? (
                   [1, 2, 3].map(i => <View key={i} className="mr-4 w-[160px]"><ProductSkeleton /></View>)
                ) : (
                   newArrivals.map((item, index) => (
                       renderProductItem({ item, index, style: { width: 180, marginRight: 16 } })
                   ))
                )}
             </ScrollView>
          </View>

          {/* 5. Hot / Trending (Grid) */}
          <View className="gap-4">
             <View className="flex-row items-center justify-between">
               <Text variant="h2" weight="bold">Trending Now</Text>
             </View>
             
             <View className="flex-row flex-wrap gap-4">
                {isLoadingTrending ? (
                  [1, 2, 3, 4].map(i => <ProductSkeleton key={i} />)
                ) : (
                  trendingProducts.map((item, index) => (
                      renderProductItem({ item, index, style: { width: '47%' } })
                  ))
                )}
             </View>
             
             <Button 
                variant="outline" 
                label="View All Trending" 
                onPress={() => router.push('/products')}
                className="mt-2"
             />
          </View>

          {/* 6. Promotional / Discovery Section */}
          <View className="w-full h-[200px] bg-secondary rounded-[24px] overflow-hidden flex-row relative mb-6">
             <Image 
                source={{ uri: activePromo.imageUrl }} 
                className="absolute inset-0 w-full h-full opacity-60"
             />
             <View className="flex-1 p-8 justify-center items-start z-10">
                 <Text className="text-primary font-bold tracking-widest uppercase text-xs mb-2">{activePromo.subtitle}</Text>
                 <Text className="text-3xl font-bold text-primary mb-4 w-2/3">{activePromo.title}</Text>
                 <TouchableOpacity onPress={() => router.push('/products')} className="bg-black px-6 py-3 rounded-full">
                     <Text className="text-white font-bold">{activePromo.ctaText}</Text>
                 </TouchableOpacity>
             </View>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
