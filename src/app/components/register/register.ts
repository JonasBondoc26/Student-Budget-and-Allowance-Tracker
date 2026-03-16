import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class RegisterComponent {
    displayName = '';
    email = '';
    password = '';
    confirmPassword = '';
    error = signal('');
    success = signal(false);
    loading = signal(false);
    showPass = signal(false);

    constructor(private auth: AuthService, private router: Router) { }

    onSubmit(form: NgForm): void {
        if (form.invalid) return;
        if (this.password !== this.confirmPassword) {
            this.error.set('Passwords do not match.');
            return;
        }
        if (this.password.length < 6) {
            this.error.set('Password must be at least 6 characters.');
            return;
        }

        this.loading.set(true);
        this.error.set('');

        setTimeout(() => {
            const result = this.auth.register(this.displayName, this.email, this.password);
            if (result.success) {
                this.success.set(true);
                setTimeout(() => this.router.navigate(['/login']), 1500);
            } else {
                this.error.set(result.error ?? 'Registration failed.');
                this.loading.set(false);
            }
        }, 600);
    }
}
