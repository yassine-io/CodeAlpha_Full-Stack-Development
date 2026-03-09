import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.css']
})
export class LoginComponent {
    credentials = {
        email: '',
        password: ''
    };
    isLoading = false;
    error = '';

    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    onSubmit(): void {
        if (!this.credentials.email || !this.credentials.password) {
            this.error = 'Please fill in all fields.';
            return;
        }

        this.isLoading = true;
        this.error = '';

        this.authService.login(this.credentials).subscribe({
            next: (res) => {
                this.isLoading = false;
                this.router.navigate(['/products']);
            },
            error: (err) => {
                this.isLoading = false;
                this.error = 'Invalid email or password.';
                console.error(err);
            }
        });
    }
}
