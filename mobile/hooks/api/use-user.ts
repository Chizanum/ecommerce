import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-expo';
import { userService } from '@/services/user';
import { Address } from '@/types/api';

export const useAddresses = () => {
    const { getToken, isSignedIn } = useAuth();

    return useQuery({
        queryKey: ['addresses'],
        queryFn: async () => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return userService.getAddresses(token);
        },
        enabled: isSignedIn,
    });
};

export const useAddAddress = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (address: Omit<Address, '_id'>) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return userService.addAddress(token, address);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};

export const useUpdateAddress = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, address }: { id: string; address: Partial<Address> }) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return userService.updateAddress(token, id, address);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};

export const useDeleteAddress = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return userService.deleteAddress(token, id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};
