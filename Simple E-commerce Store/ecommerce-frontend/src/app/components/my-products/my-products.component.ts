import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/app.models';

@Component({
    selector: 'app-my-products',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './my-products.component.html'
})
export class MyProductsComponent implements OnInit {
    products: Product[] = [];
    loading = true;

    constructor(private productService: ProductService) { }

    ngOnInit(): void {
        this.loadMyProducts();
    }

    loadMyProducts(): void {
        this.loading = true;
        this.productService.getMyProducts().subscribe({
            next: (data) => {
                this.products = data.map(p => ({
                    ...p,
                    imageUrl: p.imageUrl ? 'http://localhost:8080' + p.imageUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=random&color=fff&size=512`
                }));
                this.loading = false;
            },
            error: (err) => {
                console.error('Erreur de chargement des produits', err);
                this.loading = false;
            }
        });
    }

    deleteProduct(id: number): void {
        if (confirm('Voulez-vous vraiment supprimer cet article de la vente ?')) {
            this.productService.deleteProduct(id).subscribe({
                next: () => {
                    this.loadMyProducts(); // Rafraichir la liste
                },
                error: (err) => {
                    console.error('Erreur lors de la suppression', err);
                    alert('Impossible de supprimer ce produit.');
                }
            });
        }
    }
}
