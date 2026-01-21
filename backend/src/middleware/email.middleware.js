export const sendNewOrderEmail = async (order) => {
    const itemsList = order.items
        .map(item => `• ${item.name} × ${item.quantity}`)
        .join('\n');

    const message = `
NEW ORDER RECEIVED

Order ID: ${order._id}

Customer:
Name: ${order.shippingAddress.fullName}
Phone: ${order.shippingAddress.phoneNumber}
City: ${order.shippingAddress.city}, ${order.shippingAddress.state}

Delivery Address:
${order.shippingAddress.streetAddress}

Items:
${itemsList}

Total: ₦${order.totalPrice}
Payment: ${order.paymentResult}
`;

    await transporter.sendMail({
        from: `"Order Bot" <${process.env.ADMIN_EMAIL}>`,
        to: process.env.ADMIN_EMAIL,
        subject: `New Order - ${order._id}`,
        text: message,
    });
};