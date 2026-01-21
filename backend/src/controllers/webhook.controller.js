import crypto from 'crypto';
import { Order } from '../models/order.model.js';

export async function handlePaystackWebhook(req, res) {
    try {
        const secret = process.env.PAYSTACK_SECRET_KEY;
        const hash = crypto.createHmac('sha512', secret)
            .update(JSON.stringify(req.body))
            .digest('hex');

        if (hash !== req.headers['x-paystack-signature']) {
            return res.status(400).send('Invalid signature');
        }

        const event = req.body;

        switch (event.event) {
            case 'charge.success':
                const { reference, amount, status } = event.data;
                console.log(`Payment successful: ${reference}`);
                // TODO: Update order status using reference
                break;
            default:
                console.log(`Unhandled event: ${event.event}`);
        }

        res.sendStatus(200);
    } catch (error) {
        console.error('Webhook error:', error);
        res.sendStatus(500);
    }
}
