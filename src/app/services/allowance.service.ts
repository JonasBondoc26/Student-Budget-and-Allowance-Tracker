import { Injectable, signal, computed } from '@angular/core';
import { AuthService } from './auth.service';
import { Allowance, AllowanceSource, BudgetStatus, getBudgetStatus } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AllowanceService {
    private _allowance = signal<Allowance | null>(null);

    readonly allowance = this._allowance.asReadonly();

    constructor(private auth: AuthService) {
        this.loadAllowance();
    }

    private key(): string {
        return `budget_ed_allowance_${this.auth.getCurrentUid()}`;
    }

    loadAllowance(): void {
        try {
            const raw = localStorage.getItem(this.key());
            if (raw) this._allowance.set(JSON.parse(raw));
            else this._allowance.set(null);
        } catch {
            this._allowance.set(null);
        }
    }

    setAllowance(amount: number, type: 'daily' | 'weekly', sources: AllowanceSource[]): void {
        const allowance: Allowance = {
            uid: this.auth.getCurrentUid()!,
            amount,
            type,
            sources,
            updatedAt: new Date()
        };
        localStorage.setItem(this.key(), JSON.stringify(allowance));
        this._allowance.set(allowance);
    }

    getAllowanceAmount(): number {
        return this._allowance()?.amount ?? 0;
    }

    getRemainingBalance(totalSpent: number): number {
        return this.getAllowanceAmount() - totalSpent;
    }

    getBudgetUsagePercent(totalSpent: number): number {
        const amt = this.getAllowanceAmount();
        if (amt <= 0) return 0;
        return Math.min(Math.round((totalSpent / amt) * 100), 100);
    }

    getBudgetStatus(totalSpent: number): BudgetStatus {
        return getBudgetStatus(this.getBudgetUsagePercent(totalSpent));
    }
}
