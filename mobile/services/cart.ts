import { apiClient } from './api-client';
import { Cart, CartItem, ApiResponse } from '../types/api';

export const cartService = {
    get: async (token: string): Promise<Cart> => {
        const { data } = await apiClient.get<ApiResponse<Cart>>('/cart', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.data;
    },

    addItem: async (token: string, productId: string, quantity: number): Promise<Cart> => {
        const { data } = await apiClient.post<ApiResponse<Cart>>(
            '/cart/items',
            { productId, quantity },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return data.data;
    },

    updateItem: async (token: string, productId: string, quantity: number): Promise<Cart> => {
        const { data } = await apiClient.patch<ApiResponse<Cart>>(
            `/cart/items/${productId}`,
            { quantity },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return data.data;
    },

    removeItem: async (token: string, productId: string): Promise<Cart> => {
        const { data } = await apiClient.delete<ApiResponse<Cart>>(`/cart/items/${productId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.data;
    },

    clear: async (token: string): Promise<void> => {
        await apiClient.delete('/cart', {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};
