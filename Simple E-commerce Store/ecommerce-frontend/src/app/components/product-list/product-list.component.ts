import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/app.models';
import { CartService } from '../../services/cart.service';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
    products: Product[] = [];
    loading = true;

    // Pagination & Filtres
    currentPage = 0;
    pageSize = 6;
    totalPages = 0;
    categoryFilter = '';
    categories = ['Electronique', 'Vêtements', 'Maison', 'Livres', 'Jeux', 'Sports', 'Autres'];

    constructor(
        private productService: ProductService,
        private cartService: CartService
    ) { }

    ngOnInit(): void {
        this.loadProducts();
    }

    loadProducts(): void {
        this.loading = true;
        this.productService.getProducts(this.currentPage, this.pageSize, this.categoryFilter).subscribe({
            next: (response) => {
                this.products = response.content.map(p => ({
                    ...p,
                    imageUrl: p.imageUrl ? 'http://localhost:8080' + p.imageUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=random&color=fff&size=512`
                }));
                this.totalPages = response.page.totalPages;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load products', err);
                this.products = [];
                this.loading = false;
            }
        });
    }

    onCategoryChange(category: string): void {
        this.categoryFilter = category;
        this.currentPage = 0; // reset to first page
        this.loadProducts();
    }

    nextPage(): void {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.loadProducts();
        }
    }

    prevPage(): void {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.loadProducts();
        }
    }

    addToCart(product: Product, event: Event): void {
        event.stopPropagation();
        event.preventDefault();
        this.cartService.addToCart(product, 1);
    }
}
