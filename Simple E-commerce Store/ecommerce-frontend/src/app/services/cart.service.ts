import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, Product } from '../models/app.models';

@Injectable({
    providedIn: 'root'
})
export class CartService {

    private items: CartItem[] = [];
    private cartSubject = new BehaviorSubject<CartItem[]>([]);
    public cart$ = this.cartSubject.asObservable();

    constructor() {
        // Load from local storage
        const stored = localStorage.getItem('cart');
        if (stored) {
            try {
                this.items = JSON.parse(stored);
                this.cartSubject.next(this.items);
            } catch (e) { }
        }
    }

    addToCart(product: Product, quantity: number = 1): void {
        const existing = this.items.find(i => i.product.id === product.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            this.items.push({ product, quantity });
        }
        this.sync();
    }

    removeFromCart(productId: number): void {
        this.items = this.items.filter(i => i.product.id !== productId);
        this.sync();
    }

    updateQuantity(productId: number, quantity: number): void {
        const item = this.items.find(i => i.product.id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.sync();
            }
        }
    }

    clearCart(): void {
        this.items = [];
        this.sync();
    }

    getTotal(): number {
        return this.items.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    }

    getItems(): CartItem[] {
        return [...this.items];
    }

    private sync(): void {
        localStorage.setItem('cart', JSON.stringify(this.items));
        this.cartSubject.next(this.items);
    }
}
