import { apiClient } from './api-client';
import { Category, ApiResponse } from '../types/api';

export const categoryService = {
    getAll: async (): Promise<Category[]> => {
        const { data } = await apiClient.get<ApiResponse<Category[]>>('/categories');
        return data.data;
    },

    getById: async (id: string): Promise<Category> => {
        const { data } = await apiClient.get<ApiResponse<Category>>(`/categories/${id}`);
        return data.data;
    },
};
