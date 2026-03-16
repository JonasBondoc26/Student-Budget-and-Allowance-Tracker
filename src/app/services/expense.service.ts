import { Injectable, signal, computed } from '@angular/core';
import { AuthService } from './auth.service';
import { Expense, ExpenseCategory, CATEGORIES } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
    private _expenses = signal<Expense[]>([]);

    readonly expenses = this._expenses.asReadonly();
    readonly totalSpent = computed(() =>
        this._expenses().reduce((sum, e) => sum + e.amount, 0)
    );

    constructor(private auth: AuthService) {
        this.auth.currentUser(); // trigger initial load
        this.loadExpenses();
    }

    private key(): string {
        return `budget_ed_expenses_${this.auth.getCurrentUid()}`;
    }

    loadExpenses(): void {
        try {
            const raw = localStorage.getItem(this.key());
            const list: Expense[] = raw ? JSON.parse(raw) : [];
            this._expenses.set(list);
        } catch {
            this._expenses.set([]);
        }
    }

    private persist(list: Expense[]): void {
        localStorage.setItem(this.key(), JSON.stringify(list));
        this._expenses.set(list);
    }

    addExpense(data: Omit<Expense, 'id' | 'uid' | 'createdAt'>): void {
        const expense: Expense = {
            ...data,
            id: 'exp_' + Date.now() + '_' + Math.random().toString(36).slice(2),
            uid: this.auth.getCurrentUid()!,
            createdAt: new Date()
        };
        this.persist([expense, ...this._expenses()]);
    }

    deleteExpense(id: string): void {
        this.persist(this._expenses().filter(e => e.id !== id));
    }

    clearAllExpenses(): void {
        this.persist([]);
    }

    getRecentExpenses(n = 5): Expense[] {
        return this._expenses().slice(0, n);
    }

    getExpensesByCategory(): { category: ExpenseCategory; total: number; label: string; color: string }[] {
        const map = new Map<ExpenseCategory, number>();
        for (const e of this._expenses()) {
            map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
        }
        return CATEGORIES
            .map(c => ({ category: c.key, total: map.get(c.key) ?? 0, label: c.label, color: c.color }))
            .filter(c => c.total > 0);
    }

    getWeeklyTrends(): { day: string; total: number }[] {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const now = new Date();
        const result: { day: string; total: number }[] = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const total = this._expenses()
                .filter(e => e.date === dateStr)
                .reduce((s, e) => s + e.amount, 0);
            result.push({ day: days[d.getDay()], total });
        }
        return result;
    }

    getMonthlyTrends(): { week: string; total: number }[] {
        const now = new Date();
        const result: { week: string; total: number }[] = [];

        for (let i = 3; i >= 0; i--) {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - i * 7 - 6);
            const weekEnd = new Date(now);
            weekEnd.setDate(now.getDate() - i * 7);

            const startStr = weekStart.toISOString().split('T')[0];
            const endStr = weekEnd.toISOString().split('T')[0];
            const total = this._expenses()
                .filter(e => e.date >= startStr && e.date <= endStr)
                .reduce((s, e) => s + e.amount, 0);
            result.push({ week: `Week ${4 - i}`, total });
        }
        return result;
    }

    getBalanceOverTime(allowance: number): { date: string; balance: number }[] {
        const sorted = [...this._expenses()].sort((a, b) => a.date.localeCompare(b.date));
        let running = allowance;
        return sorted.map(e => {
            running -= e.amount;
            return { date: e.date, balance: running };
        });
    }

    getFilteredExpenses(filter: 'week' | 'month' | 'all'): Expense[] {
        const now = new Date();
        if (filter === 'all') return this._expenses();

        const cutoff = new Date(now);
        if (filter === 'week') cutoff.setDate(now.getDate() - 7);
        if (filter === 'month') cutoff.setMonth(now.getMonth() - 1);
        const cutoffStr = cutoff.toISOString().split('T')[0];
        return this._expenses().filter(e => e.date >= cutoffStr);
    }
}
