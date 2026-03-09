import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
    isLoggedIn = false;
    cartItemCount = 0;
    mobileMenuOpen = false;

    constructor(
        private authService: AuthService,
        private cartService: CartService
    ) { }

    ngOnInit(): void {
        this.authService.currentUser$.subscribe(userToken => {
            this.isLoggedIn = !!userToken;
        });

        this.cartService.cart$.subscribe(items => {
            this.cartItemCount = items.reduce((total, item) => total + item.quantity, 0);
        });
    }

    logout(): void {
        this.authService.logout();
        this.mobileMenuOpen = false;
    }

    toggleMobileMenu(): void {
        this.mobileMenuOpen = !this.mobileMenuOpen;
    }
}
