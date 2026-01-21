import { apiClient } from './api-client';
import { ApiResponse } from '../types/api';

export interface HeroConfig {
    title: string;
    subtitle: string;
    ctaText: string;
    imageUrl: string;
}

export const configService = {
    getHero: async (): Promise<HeroConfig> => {
        const { data } = await apiClient.get<ApiResponse<HeroConfig>>('/config/hero');
        return data.data;
    },
    getPromo: async (): Promise<HeroConfig> => {
        const { data } = await apiClient.get<ApiResponse<HeroConfig>>('/config/promo');
        return data.data;
    },
};
