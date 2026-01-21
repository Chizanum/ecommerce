import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productService } from '@/services/products';

export const useInfiniteProducts = (params?: { categoryId?: string; search?: string; limit?: number; sortBy?: string }) => {
    return useInfiniteQuery({
        queryKey: ['products', 'infinite', params],
        queryFn: ({ pageParam = 1 }) =>
            productService.getPaginated({ ...params, page: pageParam, limit: params?.limit || 10 }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const { page, totalPages } = lastPage.pagination;
            return page < totalPages ? page + 1 : undefined;
        },
        refetchInterval: 1000 * 60, // 1 minute
    });
};

export const useProducts = (params?: { categoryId?: string; search?: string }) => {
    return useQuery({
        queryKey: ['products', params],
        queryFn: () => productService.getAll(params),
        refetchInterval: 1000 * 60, // 1 minute
    });
};

export const useProduct = (id: string) => {
    return useQuery({
        queryKey: ['products', id],
        queryFn: () => productService.getById(id),
        enabled: !!id,
        staleTime: 1000 * 10, // 10 seconds for detail view
        refetchInterval: 1000 * 60, // 1 minute
    });
};

export const useFeaturedProducts = () => {
    return useQuery({
        queryKey: ['products', 'featured'],
        queryFn: () => productService.getFeatured(),
        refetchInterval: 1000 * 60, // 1 minute
    });
};
