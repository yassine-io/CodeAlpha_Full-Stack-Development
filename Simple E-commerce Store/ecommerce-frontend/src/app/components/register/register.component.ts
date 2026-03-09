import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css']
})
export class RegisterComponent {
    userData = {
        prenom: '',
        nom: '',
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
        if (!this.userData.prenom || !this.userData.nom || !this.userData.email || !this.userData.password) {
            this.error = 'Please fill in all fields.';
            return;
        }

        this.isLoading = true;
        this.error = '';

        this.authService.register(this.userData).subscribe({
            next: (res) => {
                this.isLoading = false;
                this.router.navigate(['/products']);
            },
            error: (err) => {
                this.isLoading = false;
                this.error = err.error?.message || 'Registration failed. Please try again.';
                console.error(err);
            }
        });
    }
}
