import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AllowanceService } from '../../services/allowance.service';
import { AuthService } from '../../services/auth.service';
import { AllowanceSource } from '../../models/models';

@Component({
    selector: 'app-manage-allowance',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './manage-allowance.html',
    styleUrl: './manage-allowance.css'
})
export class ManageAllowanceComponent implements OnInit {
    amount_val = 0;
    type_val: 'daily' | 'weekly' = 'weekly';
    sources: AllowanceSource[] = ['allowance'];

    saved = signal(false);
    loading = signal(false);

    constructor(
        public allowanceService: AllowanceService,
        public auth: AuthService
    ) { }

    ngOnInit(): void {
        this.allowanceService.loadAllowance();
        const current = this.allowanceService.allowance();
        if (current) {
            this.amount_val = current.amount;
            this.type_val = current.type;
            this.sources = [...current.sources];
        }
    }

    toggleSource(src: AllowanceSource): void {
        if (this.sources.includes(src)) {
            if (this.sources.length > 1) this.sources = this.sources.filter(s => s !== src);
        } else {
            this.sources = [...this.sources, src];
        }
    }

    hasSource(src: AllowanceSource): boolean {
        return this.sources.includes(src);
    }

    onSubmit(form: NgForm): void {
        if (form.invalid || this.amount_val <= 0) return;
        this.loading.set(true);

        setTimeout(() => {
            this.allowanceService.setAllowance(this.amount_val, this.type_val, this.sources);
            this.saved.set(true);
            this.loading.set(false);
            setTimeout(() => this.saved.set(false), 3000);
        }, 500);
    }

    get currentAllowance() { return this.allowanceService.allowance(); }
    get sourceLabels(): Record<AllowanceSource, string> {
        return { allowance: 'Allowance', scholarship: 'Scholarship', parttime: 'Part-time Job' };
    }

    formatCurrency(n: number): string {
        return '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
}
