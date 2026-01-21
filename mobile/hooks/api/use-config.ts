import { useQuery } from '@tanstack/react-query';
import { configService } from '@/services/config';

export const useHeroConfig = () => {
    return useQuery({
        queryKey: ['config', 'hero'],
        queryFn: configService.getHero,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};

export const usePromoConfig = () => {
    return useQuery({
        queryKey: ['config', 'promo'],
        queryFn: configService.getPromo,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};
