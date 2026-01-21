import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/categories';

export const useCategories = () => {
    return useQuery({
        queryKey: ['categories'],
        queryFn: () => categoryService.getAll(),
    });
};

export const useCategory = (id: string) => {
    return useQuery({
        queryKey: ['categories', id],
        queryFn: () => categoryService.getById(id),
        enabled: !!id,
    });
};
