import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@clerk/clerk-expo';
import { cartService } from '@/services/cart';
import { Cart, CartItem } from '@/types/api';
import { useMemo } from 'react';

export const useCartCount = () => {
    const { data: cart } = useCart();
    return useMemo(() => {
        return cart?.items.reduce((acc, item) => acc + item.quantity, 0) || 0;
    }, [cart]);
};

export const useCart = () => {
    const { getToken, isSignedIn } = useAuth();

    return useQuery({
        queryKey: ['cart'],
        queryFn: async () => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return cartService.get(token);
        },
        enabled: isSignedIn,
        staleTime: 0, // Always fetch fresh cart data
    });
};

export const useAddToCart = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return cartService.addItem(token, productId, quantity);
        },
        // Optimistic Update
        onMutate: async ({ productId, quantity }) => {
            // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
            await queryClient.cancelQueries({ queryKey: ['cart'] });

            // Snapshot the previous value
            const previousCart = queryClient.getQueryData<Cart>(['cart']);

            // Optimistically update to the new value
            if (previousCart) {
                const updatedItems = [...previousCart.items];
                const existingItemIndex = updatedItems.findIndex(item => item.productId === productId);

                if (existingItemIndex > -1) {
                    updatedItems[existingItemIndex] = {
                        ...updatedItems[existingItemIndex],
                        quantity: updatedItems[existingItemIndex].quantity + quantity
                    };
                } else {
                    updatedItems.push({ productId, quantity });
                }

                queryClient.setQueryData(['cart'], {
                    ...previousCart,
                    items: updatedItems,
                });
            }

            return { previousCart };
        },
        // If the mutation fails, use the context returned from onMutate to roll back
        onError: (err, newTodo, context) => {
            if (context?.previousCart) {
                queryClient.setQueryData(['cart'], context.previousCart);
            }
        },
        // Always refetch after error or success:
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
        },
    });
};

export const useUpdateCartItem = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, quantity }: { productId: string; quantity: number }) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return cartService.updateItem(token, productId, quantity);
        },
        onMutate: async ({ productId, quantity }) => {
            await queryClient.cancelQueries({ queryKey: ['cart'] });
            const previousCart = queryClient.getQueryData<Cart>(['cart']);

            if (previousCart) {
                const updatedItems = previousCart.items.map(item =>
                    item.productId === productId ? { ...item, quantity } : item
                );

                queryClient.setQueryData(['cart'], {
                    ...previousCart,
                    items: updatedItems,
                });
            }

            return { previousCart };
        },
        onError: (err, variables, context) => {
            if (context?.previousCart) {
                queryClient.setQueryData(['cart'], context.previousCart);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
        },
    });
};

export const useRemoveFromCart = () => {
    const { getToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (productId: string) => {
            const token = await getToken();
            if (!token) throw new Error('No token found');
            return cartService.removeItem(token, productId);
        },
        onMutate: async (productId) => {
            await queryClient.cancelQueries({ queryKey: ['cart'] });
            const previousCart = queryClient.getQueryData<Cart>(['cart']);

            if (previousCart) {
                const updatedItems = previousCart.items.filter(item => item.productId !== productId);

                queryClient.setQueryData(['cart'], {
                    ...previousCart,
                    items: updatedItems,
                });
            }

            return { previousCart };
        },
        onError: (err, productId, context) => {
            if (context?.previousCart) {
                queryClient.setQueryData(['cart'], context.previousCart);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
        },
    });
};
