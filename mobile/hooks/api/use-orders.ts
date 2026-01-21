import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-expo';
import { orderService } from '@/services/orders';
import { Order } from '@/types/api';

export const useOrders = () => {
    const { getToken, isSignedIn } = useAuth();

    return useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return orderService.getAll(token);
        },
        enabled: isSignedIn,
    });
};

export const useOrder = (id: string) => {
    const { getToken, isSignedIn } = useAuth();

    return useQuery({
        queryKey: ['orders', id],
        queryFn: async () => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return orderService.getById(token, id);
        },
        enabled: isSignedIn && !!id,
    });
};

export const useCreateOrder = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (orderData: Partial<Order>) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return orderService.create(token, orderData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            queryClient.invalidateQueries({ queryKey: ['products'] }); // Reflect stock changes
        },
    });
};
