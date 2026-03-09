export interface User {
    id?: number;
    prenom: string;
    nom: string;
    email: string;
    role?: string;
}

export interface AuthResponse {
    token: string;
}

export interface PaginatedResponse<T> {
    content: T[];
    page: {
        size: number;
        totalElements: number;
        totalPages: number;
        number: number;
    };
}

export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl?: string;
    category?: string;
    sellerId?: number;
    sellerName?: string;
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface OrderItemRequest {
    productId: number;
    quantity: number;
}

export interface OrderRequest {
    items: OrderItemRequest[];
}

export interface OrderItemResponse {
    productId: number;
    productName: string;
    quantity: number;
    price: number;
}

export interface OrderResponse {
    id: number;
    userId: number;
    orderDate: string;
    totalAmount: number;
    status: string;
    items: OrderItemResponse[];
}
