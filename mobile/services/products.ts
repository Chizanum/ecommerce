import { apiClient } from './api-client';
import { Product, ApiResponse, PaginatedResponse } from '../types/api';

export const productService = {
    getPaginated: async (params?: {
        categoryId?: string;
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: string;
    }): Promise<PaginatedResponse<Product>> => {
        const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', { params });
        return data;
    },

    getAll: async (params?: { categoryId?: string; search?: string }): Promise<Product[]> => {
        const { data } = await apiClient.get<ApiResponse<Product[]>>('/products', { params });
        return data.data;
    },

    getById: async (id: string): Promise<Product> => {
        const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
        return data.data;
    },

    getFeatured: async (): Promise<Product[]> => {
        const { data } = await apiClient.get<ApiResponse<Product[]>>('/products/featured');
        return data.data;
    },
};
