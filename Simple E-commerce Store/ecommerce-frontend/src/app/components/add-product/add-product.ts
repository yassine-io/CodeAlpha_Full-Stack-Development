import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/app.models';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-product.html',
  styleUrls: ['./add-product.css']
})
export class AddProduct {
  product: Partial<Product> = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: ''
  };
  categories = ['Electronique', 'Vêtements', 'Maison', 'Livres', 'Jeux', 'Sports', 'Autres'];
  selectedFile: File | undefined = undefined;
  isLoading = false;
  errorMessage = '';

  constructor(private productService: ProductService, private router: Router) { }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  onSubmit() {
    this.isLoading = true;
    this.errorMessage = '';
    this.productService.createProduct(this.product, this.selectedFile).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/products']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors de la création du produit. Veuillez réessayer.';
        console.error(err);
      }
    });
  }
}
