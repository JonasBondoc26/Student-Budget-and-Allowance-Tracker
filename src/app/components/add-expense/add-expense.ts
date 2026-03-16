import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { ExpenseService } from '../../services/expense.service';
import { AllowanceService } from '../../services/allowance.service';
import { AuthService } from '../../services/auth.service';
import { CATEGORIES, CategoryInfo, ExpenseCategory, getCategoryIcon } from '../../models/models';

@Component({
    selector: 'app-add-expense',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './add-expense.html',
    styleUrl: './add-expense.css'
})
export class AddExpenseComponent implements OnInit {
    categories = CATEGORIES;
    selectedCat = signal<ExpenseCategory>('food');
    amount = signal(0);
    date = signal(new Date().toISOString().split('T')[0]);
    notes = signal('');
    loading = signal(false);
    preview = signal<number | null>(null);
    submitted = signal(false);

    amount_val = 0;
    date_val = new Date().toISOString().split('T')[0];
    notes_val = '';

    constructor(
        public expenseService: ExpenseService,
        public allowanceService: AllowanceService,
        public auth: AuthService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.expenseService.loadExpenses();
        this.allowanceService.loadAllowance();
    }

    selectCategory(key: ExpenseCategory): void {
        this.selectedCat.set(key);
        this.updatePreview();
    }

    updatePreview(): void {
        if (this.amount_val > 0) {
            const remaining = this.allowanceService.getRemainingBalance(this.expenseService.totalSpent());
            this.preview.set(remaining - this.amount_val);
        } else {
            this.preview.set(null);
        }
    }

    getCategoryInfo(key: ExpenseCategory): CategoryInfo {
        return CATEGORIES.find(c => c.key === key)!;
    }

    getCategoryIcon(category: ExpenseCategory): string {
        return getCategoryIcon(category);
    }

    onSubmit(form: NgForm): void {
        if (form.invalid || this.amount_val <= 0) return;
        this.loading.set(true);

        setTimeout(() => {
            this.expenseService.addExpense({
                category: this.selectedCat(),
                amount: this.amount_val,
                date: this.date_val,
                notes: this.notes_val
            });
            this.submitted.set(true);
            setTimeout(() => this.router.navigate(['/dashboard']), 1200);
        }, 500);
    }

    get remainingAfter(): number {
        return this.allowanceService.getRemainingBalance(this.expenseService.totalSpent()) - this.amount_val;
    }

    formatCurrency(n: number): string {
        return '₱' + Math.abs(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}
