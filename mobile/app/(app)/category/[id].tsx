import React, { useState } from 'react';
import { View, FlatList, ActivityIndicator, Modal, TouchableWithoutFeedback, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Search, SlidersHorizontal, ArrowUpDown, LayoutList, LayoutGrid, Check } from 'lucide-react-native';
import { useInfiniteProducts } from '@/hooks/api/use-products';
import { useAddToCart, useCart, useUpdateCartItem, useRemoveFromCart } from '@/hooks/api/use-cart';
import { useWishlist } from '@/context/wishlist-context';
import { ProductCard } from '@/components/ui/product-card';
import { ScalePressable } from '@/components/ui/scale-pressable';
import { ProductSkeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import Animated, { FadeInUp } from 'react-native-reanimated';

const FilterPill = ({ label, isActive, onPress }: { label: string; isActive: boolean; onPress: () => void }) => (
  <ScalePressable
    onPress={onPress}
    className={`px-5 py-2.5 rounded-full border ${
      isActive 
        ? 'bg-black border-black' 
        : 'bg-white border-gray-200'
    }`}
  >
    <Text className={`font-medium ${isActive ? 'text-white' : 'text-gray-900'}`}>
      {label}
    </Text>
  </ScalePressable>
);

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const categoryTitle = typeof id === 'string' ? id.charAt(0).toUpperCase() + id.slice(1) : 'Category';

  // State for filters & sort
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortBy, setSortBy] = useState('recent'); // 'recent', 'price_asc', 'price_desc', 'newest'

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteProducts({
    categoryId: typeof id === 'string' ? id : undefined,
    limit: 10,
    sortBy: sortBy,
    // Note: In a real app, 'selectedFilter' would map to a specific backend filter param (e.g. subcategory, tag)
    // For now, we'll assume the hook handles 'filter' or we just pass it if supported.
    // filter: selectedFilter === 'All' ? undefined : selectedFilter 
  });

  const { mutate: addToCart } = useAddToCart();
  const { data: cart } = useCart();
  const { mutate: updateQuantity } = useUpdateCartItem();
  const { mutate: removeItem } = useRemoveFromCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const products = data?.pages.flatMap((page) => page.data) || [];

  const sortOptions = [
    { label: 'Most Recent', value: 'recent' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Newest Arrivals', value: 'newest' },
  ];

  const renderItem = ({ item, index }: { item: any; index: number }) => {
     // ... (same as before)
     const cartItem = cart?.items.find((i: any) => i.productId === item.id);
     const isWishlisted = isInWishlist(item.id);
    
    return (
      <Animated.View 
        entering={FadeInUp.delay(index * 100).duration(500)}
        className={`flex-1 p-2 ${viewMode === 'grid' ? 'max-w-[50%]' : 'max-w-full'}`}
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
          onUpdateQuantity={(product, newQuantity) => {
            if (newQuantity <= 0) {
              removeItem(product.id);
            } else {
              updateQuantity({ productId: product.id, quantity: newQuantity });
            }
          }}
        />
      </Animated.View>
    );
  };

  const renderFooter = () => {
     // ... (same as before)
     if (!isFetchingNextPage) return <View className="h-10" />;
    return (
      <View className="py-12">
        <ActivityIndicator color="#000" />
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* 1. Top Navigation Bar */}
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
        <ScalePressable onPress={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft size={24} color="#000" />
        </ScalePressable>
        
        <Text className="text-xl font-semibold text-black">{categoryTitle}</Text>
        
        <ScalePressable className="p-2 -mr-2">
          <Search size={24} color="#000" />
        </ScalePressable>
      </View>

      {/* 2. Filter and View Controls */}
      <View className="py-4 space-y-4">
        {/* Top Row: Filter, Sort & View Toggle */}
        <View className="px-6 flex-row items-center justify-between">
          <View className="flex-row gap-3">
             {/* Filter Button */}
            <ScalePressable className="bg-gray-100 rounded-lg p-2.5">
              <SlidersHorizontal size={20} color="#000" strokeWidth={2} />
            </ScalePressable>

            {/* Sort Button */}
            <ScalePressable 
                onPress={() => setShowSortModal(true)}
                className="bg-gray-100 rounded-lg p-2.5 flex-row items-center gap-2"
            >
              <ArrowUpDown size={20} color="#000" strokeWidth={2} />
              {/* Optional: Show active sort label if needed, but icon is cleaner */}
            </ScalePressable>
          </View>

          {/* Grid/List View Toggle */}
          <ScalePressable 
            onPress={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
            className="bg-gray-100 rounded-lg p-2.5"
          >
            {viewMode === 'grid' ? (
              <LayoutList size={20} color="#000" strokeWidth={2} />
            ) : (
              <LayoutGrid size={20} color="#000" strokeWidth={2} />
            )}
          </ScalePressable>
        </View>

        {/* Filter Pills - Horizontal Scroll */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        >
          {['All', 'Jackets', 'Shoes', 'Accessories', 'New Arrivals', 'Sale'].map((filter) => (
             <FilterPill 
                key={filter} 
                label={filter} 
                isActive={selectedFilter === filter} 
                onPress={() => setSelectedFilter(filter === selectedFilter ? 'All' : filter)} 
             />
          ))}
        </ScrollView>
      </View>

      {/* 3. Product Grid */}
      <FlatList
        key={viewMode} // Force re-render when switching views
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
        columnWrapperStyle={viewMode === 'grid' ? { justifyContent: 'space-between' } : undefined}
        onEndReached={() => {
          if (hasNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />

      {/* Sort Modal */}
      <Modal
        visible={showSortModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSortModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowSortModal(false)}>
            <View className="flex-1 bg-black/40 justify-end">
                <TouchableWithoutFeedback>
                    <View className="bg-white rounded-t-[32px] p-6 pb-12">
                        <View className="items-center mb-6">
                            <View className="w-12 h-1 bg-gray-300 rounded-full" />
                        </View>
                        <Text className="text-xl font-bold text-center mb-6">Sort By</Text>
                        
                        <View className="gap-2">
                            {sortOptions.map((option) => (
                                <ScalePressable 
                                    key={option.value}
                                    onPress={() => {
                                        setSortBy(option.value);
                                        setShowSortModal(false);
                                    }}
                                    className={`flex-row items-center justify-between p-4 rounded-xl ${
                                        sortBy === option.value ? 'bg-gray-100' : 'bg-transparent'
                                    }`}
                                >
                                    <Text className={`font-medium ${sortBy === option.value ? 'text-black' : 'text-gray-600'}`}>
                                        {option.label}
                                    </Text>
                                    {sortBy === option.value && <Check size={20} color="#000" />}
                                </ScalePressable>
                            ))}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

