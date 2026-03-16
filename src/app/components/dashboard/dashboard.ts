import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ExpenseService } from '../../services/expense.service';
import { AllowanceService } from '../../services/allowance.service';
import {
    CATEGORIES, FINANCIAL_TIPS, CategoryInfo, FinancialTip,
    BudgetStatus, getBudgetStatus, getCategoryIcon, ExpenseCategory
} from '../../models/models';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
    categories = CATEGORIES;
    tips: FinancialTip[] = [];
    currentTip = signal<FinancialTip | null>(null);
    tipIndex = 0;

    constructor(
        public auth: AuthService,
        public expenseService: ExpenseService,
        public allowanceService: AllowanceService
    ) { }

    ngOnInit(): void {
        this.expenseService.loadExpenses();
        this.allowanceService.loadAllowance();
        this.tips = this.shuffleTips();
        this.currentTip.set(this.tips[0]);
    }

    get totalBudget(): number { return this.allowanceService.getAllowanceAmount(); }
    get totalSpent(): number { return this.expenseService.totalSpent(); }
    get remaining(): number { return this.allowanceService.getRemainingBalance(this.totalSpent); }
    get usagePercent(): number { return this.allowanceService.getBudgetUsagePercent(this.totalSpent); }
    get budgetStatus(): BudgetStatus { return getBudgetStatus(this.usagePercent); }
    get recentExpenses() { return this.expenseService.getRecentExpenses(5); }
    get transactionCount(): number { return this.expenseService.expenses().length; }

    get progressClass(): string {
        return {
            safe: 'progress-safe',
            warning: 'progress-warning',
            danger: 'progress-danger',
            critical: 'progress-critical'
        }[this.budgetStatus] ?? 'progress-safe';
    }

    get alertClass(): string {
        return {
            safe: '',
            warning: 'alert-warning',
            danger: 'alert-danger',
            critical: 'alert-critical'
        }[this.budgetStatus] ?? '';
    }

    get alertIcon(): string {
        return { safe: '✅', warning: '🟡', danger: '🟠', critical: '🔴' }[this.budgetStatus] ?? '';
    }

    get alertTitle(): string {
        return {
            safe: 'Budget on track!',
            warning: 'Approaching budget limit',
            danger: 'Near budget limit — slow down!',
            critical: 'Budget exceeded!'
        }[this.budgetStatus] ?? '';
    }

    get alertBody(): string {
        return {
            safe: `You've used ${this.usagePercent}% of your budget. Keep it up!`,
            warning: `You've used ${this.usagePercent}% of your budget. Review your spending.`,
            danger: `${this.usagePercent}% used. Limit non-essential expenses now.`,
            critical: `You've exceeded your budget by ₱${Math.abs(this.remaining).toFixed(2)}.`
        }[this.budgetStatus] ?? '';
    }

    getCategoryInfo(key: string): CategoryInfo {
        return CATEGORIES.find(c => c.key === key) ?? CATEGORIES[0];
    }

    getCategoryIcon(category: ExpenseCategory): string {
        return getCategoryIcon(category);
    }

    deleteExpense(id?: string): void {
        if (!id) return;
        if (confirm('Remove this expense?')) this.expenseService.deleteExpense(id);
    }

    clearAllExpenses(): void {
        if (this.expenseService.expenses().length === 0) return;
        if (confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
            this.expenseService.clearAllExpenses();
        }
    }

    nextTip(): void {
        this.tipIndex = (this.tipIndex + 1) % this.tips.length;
        this.currentTip.set(this.tips[this.tipIndex]);
    }

    private shuffleTips(): FinancialTip[] {
        return [...FINANCIAL_TIPS].sort(() => Math.random() - 0.5);
    }

    formatCurrency(n: number): string {
        return '₱' + Math.abs(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}
