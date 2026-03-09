import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/app.models';
import { CartService } from '../../services/cart.service';

@Component({
    selector: 'app-product-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './product-detail.component.html',
    styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
    product: Product | null = null;
    loading = true;
    quantity = 1;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private productService: ProductService,
        private cartService: CartService
    ) { }

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        if (id) {
            this.productService.getProductById(id).subscribe({
                next: (data) => {
                    this.product = {
                        ...data,
                        imageUrl: data.imageUrl ? 'http://localhost:8080' + data.imageUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=random&color=fff&size=512`
                    };
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    // Fake data for UI preview
                    this.product = {
                        id: id, name: 'Premium Wireless Headphones', description: 'Crystal clear sound with active noise cancellation. Long lasting battery and comfortable ear pads make this the perfect daily driver.', price: 299.99, stock: 15, imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800'
                    };
                    this.loading = false;
                }
            });
        }
    }

    increment(): void {
        if (this.product && this.quantity < this.product.stock) {
            this.quantity++;
        }
    }

    decrement(): void {
        if (this.quantity > 1) {
            this.quantity--;
        }
    }

    addToCart(): void {
        if (this.product) {
            this.cartService.addToCart(this.product, this.quantity);
            this.router.navigate(['/cart']);
        }
    }
}
