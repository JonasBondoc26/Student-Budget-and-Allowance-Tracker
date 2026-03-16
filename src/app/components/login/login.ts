import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class LoginComponent {
    email = '';
    password = '';
    error = signal('');
    loading = signal(false);
    showPass = signal(false);

    constructor(private auth: AuthService, private router: Router) { }

    onSubmit(form: NgForm): void {
        if (form.invalid) return;
        this.loading.set(true);
        this.error.set('');

        // Simulate async
        setTimeout(() => {
            const result = this.auth.login(this.email, this.password);
            if (result.success) {
                this.router.navigate(['/dashboard']);
            } else {
                this.error.set(result.error ?? 'Login failed.');
                this.loading.set(false);
            }
        }, 600);
    }
}
