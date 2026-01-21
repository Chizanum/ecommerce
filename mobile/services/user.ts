import { apiClient } from './api-client';
import { Address, ApiResponse } from '../types/api';

export const userService = {
    getAddresses: async (token: string): Promise<Address[]> => {
        const { data } = await apiClient.get<{ addresses: Address[] }>('/users/addresses', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.addresses;
    },

    addAddress: async (token: string, address: Omit<Address, '_id'>): Promise<Address> => {
        const { data } = await apiClient.post<{ address: Address }>('/users/addresses', address, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.address;
    },

    updateAddress: async (token: string, id: string, address: Partial<Address>): Promise<Address> => {
        const { data } = await apiClient.put<{ address: Address }>(`/users/addresses/${id}`, address, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return data.address;
    },

    deleteAddress: async (token: string, id: string): Promise<void> => {
        await apiClient.delete(`/users/addresses/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },

    trackProductView: async (token: string, productId: string): Promise<void> => {
        await apiClient.post(`/users/history/${productId}`, {}, {
            headers: { Authorization: `Bearer ${token}` },
        });
    },
};
