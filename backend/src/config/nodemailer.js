import nodemailer from 'nodemailer';
import { ENV } from './env.js';

const transporter = nodemailer.createTransport({
    host: ENV.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(ENV.SMTP_PORT || '587'),
    secure: parseInt(ENV.SMTP_PORT || '587') === 465, // true for 465, false for other ports
    auth: {
        user: ENV.SMTP_USER,
        pass: ENV.SMTP_PASS,
    },
});

const generateInvoiceHtml = (order, isForAdmin = false) => {
    const orderId = order._id.toString();
    const date = new Date(order.createdAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    // Shipping Address
    const { fullName, streetAddress, city, state, zipCode, country } = order.shippingAddress;
    const addressString = `${streetAddress}, ${city}, ${state} ${zipCode}, ${country}`;

    // Items List
    const itemsHtml = order.items.map(item => `
        <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 10px; color: #333;">${item.name}</td>
            <td style="padding: 10px; text-align: center; color: #555;">${item.quantity}</td>
            <td style="padding: 10px; text-align: right; color: #333;">$${item.price.toFixed(2)}</td>
            <td style="padding: 10px; text-align: right; font-weight: bold; color: #333;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');

    const subtotal = order.totalPrice.toFixed(2); // Assuming total logic might become more complex later

    return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <!-- Header -->
        <div style="background-color: ${isForAdmin ? '#1e293b' : '#3b82f6'}; padding: 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                ${isForAdmin ? 'New Order Notification' : 'Order Confirmation'}
            </h1>
            <p style="margin: 10px 0 0; color: #e2e8f0; font-size: 14px;">Order #${orderId.slice(-8).toUpperCase()}</p>
        </div>

        <!-- Body -->
        <div style="padding: 30px;">
            <p style="color: #4b5563; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
                ${isForAdmin
            ? `A new order has been placed by <strong>${fullName}</strong>.`
            : `Hi <strong>${fullName}</strong>, thank you for your purchase! Here is your invoice.`}
            </p>

            <!-- Order Details Grid -->
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
                <h3 style="margin-top: 0; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Order Details</h3>
                <p style="margin: 5px 0; font-size: 14px; color: #64748b;"><strong>Date:</strong> ${date}</p>
                <p style="margin: 5px 0; font-size: 14px; color: #64748b;"><strong>Status:</strong> <span style="color: #f59e0b; font-weight: bold;">${order.status}</span></p>
                
                <h3 style="margin-top: 20px; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Shipping to</h3>
                <p style="margin: 5px 0; font-size: 14px; color: #64748b;">${fullName}</p>
                <p style="margin: 5px 0; font-size: 14px; color: #64748b;">${addressString}</p>
            </div>

            <!-- Items Table -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                <thead>
                    <tr style="background-color: #f1f5f9; text-align: left;">
                        <th style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase;">Item</th>
                        <th style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; text-align: center;">Qty</th>
                        <th style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; text-align: right;">Price</th>
                        <th style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding: 15px 10px; text-align: right; color: #64748b;">Subtotal</td>
                        <td style="padding: 15px 10px; text-align: right; color: #1e293b;">$${subtotal}</td>
                    </tr>
                    <tr style="border-top: 2px solid #e2e8f0;">
                        <td colspan="3" style="padding: 15px 10px; text-align: right; font-weight: bold; color: #1e293b; font-size: 16px;">Total Amount</td>
                        <td style="padding: 15px 10px; text-align: right; font-weight: bold; color: #3b82f6; font-size: 18px;">$${subtotal}</td>
                    </tr>
                </tfoot>
            </table>

            ${isForAdmin ? `
                <div style="text-align: center; margin-top: 30px;">
                    <a href="${ENV.CLIENT_URL}/orders" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
                        Manage Order in Admin
                    </a>
                </div>
            ` : ''}

            <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 40px;">
                If you have any questions, reply to this email or contact support.
            </p>
        </div>
    </div>
    `;
}

export const sendOrderConfirmationEmails = async (order) => {
    try {
        const orderId = order._id.toString();
        // 1. Send Admin Email
        const adminMailOptions = {
            from: `"Shop Admin" <${ENV.SMTP_USER}>`,
            to: ENV.ADMIN_EMAIL,
            subject: `🔔 New Order #${orderId.slice(-8).toUpperCase()}`,
            html: generateInvoiceHtml(order, true),
        };
        const adminInfo = await transporter.sendMail(adminMailOptions);
        console.log('✅ Admin notification sent:', adminInfo.messageId);

        // 2. Send Customer Email
        // Ensure we have a user email to send to
        const customerEmail = order.userId?.email || order.shippingAddress?.email; // Fallback if you add email to address schema later

        if (customerEmail) {
            const customerMailOptions = {
                from: `"Shop Support" <${ENV.SMTP_USER}>`,
                to: customerEmail,
                subject: `Order Confirmation #${orderId.slice(-8).toUpperCase()}`,
                html: generateInvoiceHtml(order, false),
            };
            const customerInfo = await transporter.sendMail(customerMailOptions);
            console.log('✅ Customer confirmation sent:', customerInfo.messageId);
        } else {
            console.warn(`⚠️ No customer email found for order ${orderId}. Skipping customer email.`);
        }

    } catch (error) {
        console.error('❌ Error sending confirmation emails:', error);
        throw error;
    }
};

export default transporter;
