import React, { useState } from 'react';
import { View, FlatList, ActivityIndicator, RefreshControl, Alert, Modal, TouchableWithoutFeedback, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteProducts } from '@/hooks/api/use-products';
import { useCategories } from '@/hooks/api/use-categories';
import { useCart, useAddToCart, useUpdateCartItem, useRemoveFromCart } from '@/hooks/api/use-cart';
import { ProductCard } from '@/components/ui/product-card';
import { Text } from '@/components/ui/text';
import { Search, SlidersHorizontal, ArrowUpDown, LayoutList, LayoutGrid, Check, X } from 'lucide-react-native';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';
import { ProductSkeleton } from '@/components/ui/skeleton';
import { useWishlist } from '@/context/wishlist-context';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { ScalePressable } from '@/components/ui/scale-pressable';
import { Button } from '@/components/ui/button';

export default function ProductsScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [tempSelectedCategory, setTempSelectedCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Modals
  const [showSortModal, setShowSortModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  const [sortBy, setSortBy] = useState('recent');
  
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Queries
  const { data: categories } = useCategories();
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteProducts({
    categoryId: selectedCategory,
    search: debouncedSearch || undefined,
    limit: 10,
    sortBy: sortBy,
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

  const handleApplyFilter = () => {
    setSelectedCategory(tempSelectedCategory);
    setShowFilterModal(false);
  };

  const clearFilters = () => {
    setTempSelectedCategory(undefined);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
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
          onAddToCart={(product) => addToCart({ productId: product.id, quantity: 1 }, {
            onSuccess: () => Alert.alert('Success', `${product.name} added to cart!`),
            onError: (err: any) => Alert.alert('Error', err.message || 'Failed to add item to cart')
          })}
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
    if (!isFetchingNextPage) return <View className="h-10" />;
    return (
      <View className="py-12">
        <ActivityIndicator color="#000" />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View className="flex-row flex-wrap p-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
             <ProductSkeleton key={i} />
          ))}
        </View>
      );
    }
    return (
      <View className="flex-1 items-center justify-center pt-20">
        <Text variant="h3" className="text-muted-foreground">No items found</Text>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {/* Search Header */}
      <View className="px-6 pt-2 pb-4 z-10 w-full">
        <View className="flex-row items-center bg-secondary rounded-full px-4 h-14 shadow-sm w-full">
            <Search size={20} color="#71717a" className="mr-3" />
            <Input 
            placeholder="Search collection..." 
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 border-0 bg-transparent h-full text-body p-0"
            placeholderTextColor="#a1a1aa"
            containerClassName="border-0 bg-transparent flex-1"
            />
        </View>
      </View>

      {/* Filter and View Controls */}
      <View className="py-2 space-y-4">
        <View className="px-6 flex-row items-center justify-between">
          <View className="flex-row gap-3">
             {/* Filter Button */}
            <ScalePressable 
                onPress={() => {
                    setTempSelectedCategory(selectedCategory);
                    setShowFilterModal(true);
                }}
                className={`rounded-lg p-2.5 flex-row items-center gap-2 ${selectedCategory ? 'bg-black' : 'bg-gray-100'}`}
            >
              <SlidersHorizontal size={20} color={selectedCategory ? '#FFF' : '#000'} strokeWidth={2} />
              {selectedCategory && (
                  <View className="bg-white rounded-full w-5 h-5 items-center justify-center">
                    <Text className="text-black text-[10px] font-bold">1</Text>
                  </View>
              )}
            </ScalePressable>

            {/* Sort Button */}
            <ScalePressable 
                onPress={() => setShowSortModal(true)}
                className="bg-gray-100 rounded-lg p-2.5 flex-row items-center gap-2"
            >
              <ArrowUpDown size={20} color="#000" strokeWidth={2} />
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
      </View>

      {/* Product Grid */}
      <FlatList
        key={viewMode}
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? { gap: 16 } : undefined}
        contentContainerStyle={{ 
            paddingHorizontal: 24,
            paddingBottom: 120,
            gap: 24
        }}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading && products.length > 0} onRefresh={refetch} tintColor="#000" />
        }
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

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFilterModal(false)}
      >
         <View className="flex-1 bg-white">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
                <Text className="text-xl font-bold">Filters</Text>
                <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                    <X size={24} color="#000" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-6 pt-6">
                {/* Categories Section */}
                <View className="mb-8">
                    <Text className="text-lg font-bold mb-4">Categories</Text>
                    <View className="flex-row flex-wrap gap-3">
                        <TouchableOpacity
                            onPress={() => setTempSelectedCategory(undefined)}
                            className={`px-4 py-2 rounded-full border ${
                                !tempSelectedCategory ? 'bg-black border-black' : 'bg-white border-gray-200'
                            }`}
                        >
                            <Text className={!tempSelectedCategory ? 'text-white' : 'text-black'}>All</Text>
                        </TouchableOpacity>
                        
                        {categories?.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                onPress={() => setTempSelectedCategory(cat.id)}
                                className={`px-4 py-2 rounded-full border ${
                                    tempSelectedCategory === cat.id ? 'bg-black border-black' : 'bg-white border-gray-200'
                                }`}
                            >
                                <Text className={tempSelectedCategory === cat.id ? 'text-white' : 'text-black'}>
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* Footer Actions */}
            <View className="p-6 border-t border-gray-100 flex-row gap-4 safe-bottom">
                <Button 
                    variant="outline" 
                    label="Reset" 
                    className="flex-1"
                    onPress={clearFilters}
                />
                <Button 
                    variant="primary" 
                    label="Apply Filters" 
                    className="flex-[2]"
                    onPress={handleApplyFilter}
                />
            </View>
         </View>
      </Modal>
    </SafeAreaView>
  );
}
