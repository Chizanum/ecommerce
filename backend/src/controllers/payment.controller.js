import axios from 'axios';
import { ENV } from '../config/env.js';

export async function initializePayment(req, res) {
    try {
        const { email, amount } = req.body; // Amount in NGN (not kobo)

        if (!email || !amount) {
            return res.status(400).json({ message: 'Email and amount are required' });
        }

        // Paystack expects amount in kobo (multiply by 100)
        const params = {
            email,
            amount: amount * 100,
            callback_url: `${ENV.CLIENT_URL}/payment/callback` // Or handle on mobile with webview
        };

        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            params,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        res.status(200).json(response.data.data);
    } catch (error) {
        console.error('Error initializing payment:', error.response?.data || error.message);
        res.status(500).json({ message: 'Payment initialization failed', error: error.response?.data });
    }
}
