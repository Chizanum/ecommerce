import { apiClient } from './api-client';
import { Order, ApiResponse } from '../types/api';

export const orderService = {
    getAll: async (token: string): Promise<Order[]> => {
        const { data } = await apiClient.get<ApiResponse<Order[]>>('/orders', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.data;
    },

    getById: async (token: string, id: string): Promise<Order> => {
        const { data } = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.data;
    },

    create: async (token: string, orderData: Partial<Order>): Promise<Order> => {
        const { data } = await apiClient.post<ApiResponse<Order>>('/orders', orderData, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.data;
    },
};
