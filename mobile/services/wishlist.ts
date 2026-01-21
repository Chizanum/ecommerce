import { apiClient } from './api-client';
import { Product, ApiResponse } from '../types/api';

export const wishlistService = {
    getWishlist: async (token: string): Promise<Product[]> => {
        const { data } = await apiClient.get<any>('/users/wishlist', {
            headers: { Authorization: `Bearer ${token}` }
        });
        return data.wishlist;
    },

    addItem: async (token: string, productId: string): Promise<{ wishlist: string[] }> => {
        const { data } = await apiClient.post<any>('/users/wishlist',
            { productId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return data; // Backend returns { message, wishlist } directly
    },

    removeItem: async (token: string, productId: string): Promise<{ wishlist: string[] }> => {
        try {
            const { data } = await apiClient.delete<any>(`/users/wishlist/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return data; // Backend returns { message, wishlist } directly
        } catch (error) {
            console.error("Wishlist Service Error (removeItem):", error);
            throw error;
        }
    }
};
