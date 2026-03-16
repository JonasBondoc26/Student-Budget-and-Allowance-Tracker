import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('SpendWise');
  public auth = inject(AuthService);

  isAuthenticated = this.auth.isAuthenticated;
  currentUser = this.auth.currentUser;
  mobileMenuOpen = false;
  isDarkMode = true;

  ngOnInit() {
    this.applyTheme();
  }

  getInitials(): string {
    const name = this.currentUser()?.displayName;
    if (!name) return '?';
    return name.substring(0, 2).toUpperCase();
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
  }

  logout(): void {
    this.auth.logout();
    this.mobileMenuOpen = false;
  }
}
