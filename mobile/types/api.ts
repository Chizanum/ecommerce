export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    originalPrice?: number; // For sale display
    discountPercentage?: number;
    isNew?: boolean; // For "NEW" badge display
    imageUrl: string; // Keep for backward compatibility
    images: string[];
    categoryId: string;
    stock: number;
    createdAt: string;
    updatedAt: string;
}

export interface Address {
    _id: string; // MongoDB ID
    label: string;
    fullName: string;
    streetAddress: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phoneNumber: string;
    isDefault: boolean;
}

export interface UserProfile {
    id: string;
    email: string;
    name: string;
    imageUrl: string;
    addresses: Address[];
    wishlist: string[] | Product[];
}

export interface Category {
    id: string;
    name: string;
    imageUrl: string;
    description?: string;
}

export interface CartItem {
    productId: string;
    quantity: number;
    product?: Product; // Populated for UI convenience
}

export interface Cart {
    items: CartItem[];
    totalAmount: number;
}

export interface OrderItem {
    productId: string;
    name: string;
    quantity: number;
    price: number;
    image: string;
    product?: Product;
}

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface ShippingAddress {
    fullName: string;
    streetAddress: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phoneNumber: string;
}

export interface Order {
    id: string;
    userId: string;
    clerkId: string;
    items: OrderItem[];
    totalPrice: number;
    status: OrderStatus;
    shippingAddress: ShippingAddress;
    paymentReference?: string;
    createdAt: string;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
