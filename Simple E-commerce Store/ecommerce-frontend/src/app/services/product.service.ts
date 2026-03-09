import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, PaginatedResponse } from '../models/app.models';

@Injectable({
    providedIn: 'root'
})
export class ProductService {

    private apiUrl = 'http://localhost:8080/api/products';

    constructor(private http: HttpClient) { }

    getProducts(page: number = 0, size: number = 10, category?: string): Observable<PaginatedResponse<Product>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (category) {
            params = params.set('category', category);
        }

        return this.http.get<PaginatedResponse<Product>>(this.apiUrl, { params });
    }

    getMyProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(`${this.apiUrl}/my-products`);
    }

    deleteProduct(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getProductById(id: number): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${id}`);
    }

    createProduct(productConfig: Partial<Product>, imageFile?: File): Observable<Product> {
        const formData = new FormData();

        // Convert product config to Blob (JSON application/json)
        const productBlob = new Blob([JSON.stringify(productConfig)], { type: 'application/json' });
        formData.append('data', productBlob);

        if (imageFile) {
            formData.append('image', imageFile);
        }

        return this.http.post<Product>(this.apiUrl, formData);
    }
}
