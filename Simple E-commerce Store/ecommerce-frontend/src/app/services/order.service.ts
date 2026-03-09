import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderRequest, OrderResponse } from '../models/app.models';

@Injectable({
    providedIn: 'root'
})
export class OrderService {

    private apiUrl = 'http://localhost:8080/api/orders';

    constructor(private http: HttpClient) { }

    createOrder(order: OrderRequest): Observable<OrderResponse> {
        return this.http.post<OrderResponse>(this.apiUrl, order);
    }

    getUserOrders(): Observable<OrderResponse[]> {
        return this.http.get<OrderResponse[]>(this.apiUrl);
    }
}
