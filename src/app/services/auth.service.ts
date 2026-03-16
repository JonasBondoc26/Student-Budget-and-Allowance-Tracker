import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';

export interface StoredUser {
    uid: string;
    email: string;
    displayName: string;
    passwordHash: string;
    createdAt: string;
}

const USERS_KEY = 'budget_ed_users';
const SESSION_KEY = 'budget_ed_session';

function simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36) + str.length.toString(36) + 'x9q';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _currentUser = signal<StoredUser | null>(null);

    readonly currentUser = this._currentUser.asReadonly();
    readonly isAuthenticated = computed(() => this._currentUser() !== null);

    constructor(private router: Router) {
        this.restoreSession();
    }

    private restoreSession(): void {
        const sessionStr = localStorage.getItem(SESSION_KEY);
        if (!sessionStr) return;
        try {
            const session = JSON.parse(sessionStr);
            if (session?.uid && session?.expiry > Date.now()) {
                const users = this.getUsers();
                const user = users.find(u => u.uid === session.uid);
                if (user) this._currentUser.set(user);
            } else {
                localStorage.removeItem(SESSION_KEY);
            }
        } catch { localStorage.removeItem(SESSION_KEY); }
    }

    private getUsers(): StoredUser[] {
        try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
        catch { return []; }
    }

    private saveUsers(users: StoredUser[]): void {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    register(displayName: string, email: string, password: string): { success: boolean; error?: string } {
        const users = this.getUsers();
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            return { success: false, error: 'An account with this email already exists.' };
        }

        const newUser: StoredUser = {
            uid: 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2),
            email: email.toLowerCase().trim(),
            displayName: displayName.trim(),
            passwordHash: simpleHash(password),
            createdAt: new Date().toISOString()
        };

        this.saveUsers([...users, newUser]);
        return { success: true };
    }

    login(email: string, password: string): { success: boolean; error?: string } {
        const users = this.getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
        if (!user) return { success: false, error: 'No account found with this email.' };
        if (user.passwordHash !== simpleHash(password)) {
            return { success: false, error: 'Incorrect password. Please try again.' };
        }

        this._currentUser.set(user);
        const session = { uid: user.uid, expiry: Date.now() + 7 * 24 * 60 * 60 * 1000 };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return { success: true };
    }

    logout(): void {
        this._currentUser.set(null);
        localStorage.removeItem(SESSION_KEY);
        this.router.navigate(['/login']);
    }

    getCurrentUid(): string | null {
        return this._currentUser()?.uid ?? null;
    }
}
