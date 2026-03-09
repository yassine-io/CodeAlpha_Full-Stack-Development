import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/app.models';
import { OrderService } from '../../services/order.service';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './cart.component.html',
    styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
    items: CartItem[] = [];
    total = 0;
    isProcessing = false;
    orderSuccess = false;

    constructor(
        private cartService: CartService,
        private orderService: OrderService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.cartService.cart$.subscribe(items => {
            this.items = items;
            this.total = this.cartService.getTotal();
        });
    }

    updateQuantity(productId: number, newQuantity: number): void {
        if (newQuantity > 0) {
            this.cartService.updateQuantity(productId, newQuantity);
        }
    }

    removeItem(productId: number): void {
        this.cartService.removeFromCart(productId);
    }

    checkout(): void {
        if (this.items.length === 0) return;
        this.router.navigate(['/checkout']);
    }
}
