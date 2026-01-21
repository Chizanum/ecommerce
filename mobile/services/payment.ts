import { apiClient } from './api-client';

export interface PaymentInitializationResponse {
    authorization_url: string;
    access_code: string;
    reference: string;
}

export const paymentService = {
    async initialize(token: string, email: string, amount: number): Promise<PaymentInitializationResponse> {
        const response = await apiClient.post<PaymentInitializationResponse>(
            '/payments/initialize',
            { email, amount },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return response.data;
    },
};
