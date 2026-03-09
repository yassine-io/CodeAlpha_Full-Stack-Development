import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { AuthResponse } from '../models/app.models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private apiUrl = 'http://localhost:8080/api/auth';
    private currentUserSubject = new BehaviorSubject<string | null>(localStorage.getItem('token'));
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) { }

    public get currentUserToken(): string | null {
        return this.currentUserSubject.value;
    }

    public isLoggedIn(): boolean {
        return !!this.currentUserToken;
    }

    login(credentials: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials)
            .pipe(tap(response => {
                if (response && response.token) {
                    if (response.token === 'LOGIN_OK') {
                        // Mock token for testing since Spring boot response might be "LOGIN_OK" from earlier implementation
                        localStorage.setItem('token', 'fake-jwt-token');
                        this.currentUserSubject.next('fake-jwt-token');
                    } else {
                        localStorage.setItem('token', response.token);
                        this.currentUserSubject.next(response.token);
                    }
                }
            }));
    }

    register(userData: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData)
            .pipe(tap(response => {
                if (response && response.token) {
                    localStorage.setItem('token', response.token);
                    this.currentUserSubject.next(response.token);
                }
            }));
    }

    logout(): void {
        localStorage.removeItem('token');
        this.currentUserSubject.next(null);
    }
}
