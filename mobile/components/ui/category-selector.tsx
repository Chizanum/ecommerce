import { ScrollView, TouchableOpacity } from 'react-native';
import { useCategories } from '@/hooks/api/use-categories';
import { Badge } from './badge';
import { View } from 'react-native';
import { Skeleton } from './skeleton';

interface CategorySelectorProps {
  selectedId?: string;
  onSelect: (id?: string) => void;
}

export function CategorySelector({ selectedId, onSelect }: CategorySelectorProps) {
  const { data: categories, isLoading } = useCategories();

  if (isLoading) {
    return (
      <View className="flex-row px-4 space-x-2 py-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-8 w-20 rounded-full" />
        ))}
      </View>
    );
  }

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      className="py-4"
      contentContainerStyle={{ paddingHorizontal: 16 }}
    >
      <TouchableOpacity 
        onPress={() => onSelect(undefined)}
        className="mr-2"
      >
        <Badge 
          label="All" 
          variant={!selectedId ? 'primary' : 'secondary'} 
        />
      </TouchableOpacity>
      
      {categories?.map((category) => (
        <TouchableOpacity 
          key={category.id}
          onPress={() => onSelect(category.id)}
          className="mr-2"
        >
          <Badge 
            label={category.name} 
            variant={selectedId === category.id ? 'primary' : 'secondary'} 
          />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
