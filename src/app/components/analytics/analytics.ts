import { Component, OnInit, AfterViewInit, OnDestroy, signal, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { AllowanceService } from '../../services/allowance.service';
import { CATEGORIES, getCategoryIcon, ExpenseCategory } from '../../models/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

type FilterType = 'week' | 'month' | 'all';

@Component({
    selector: 'app-analytics',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './analytics.html',
    styleUrl: './analytics.css'
})
export class AnalyticsComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
    @ViewChild('barCanvas') barCanvas!: ElementRef<HTMLCanvasElement>;
    @ViewChild('lineCanvas') lineCanvas!: ElementRef<HTMLCanvasElement>;

    filter = signal<FilterType>('week');
    categories = CATEGORIES;

    private charts: Chart[] = [];

    constructor(
        public expenseService: ExpenseService,
        public allowanceService: AllowanceService
    ) { }

    ngOnInit(): void {
        this.expenseService.loadExpenses();
        this.allowanceService.loadAllowance();
    }

    ngAfterViewInit(): void {
        setTimeout(() => this.buildCharts(), 100);
    }

    ngOnDestroy(): void {
        this.charts.forEach(c => c.destroy());
    }

    setFilter(f: FilterType): void {
        this.filter.set(f);
        this.charts.forEach(c => c.destroy());
        this.charts = [];
        setTimeout(() => this.buildCharts(), 50);
    }

    get usagePercent(): number {
        return this.allowanceService.getBudgetUsagePercent(this.expenseService.totalSpent());
    }

    get progressClass(): string {
        const p = this.usagePercent;
        if (p >= 100) return 'progress-critical';
        if (p >= 90) return 'progress-danger';
        if (p >= 75) return 'progress-warning';
        return 'progress-safe';
    }

    get categoryBreakdown() {
        return this.expenseService.getExpensesByCategory();
    }

    get totalSpent(): number { return this.expenseService.totalSpent(); }
    get totalBudget(): number { return this.allowanceService.getAllowanceAmount(); }
    get remaining(): number { return this.allowanceService.getRemainingBalance(this.totalSpent); }

    formatCurrency(n: number): string {
        return '₱' + Math.abs(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    getCategoryIcon(category: ExpenseCategory): string {
        return getCategoryIcon(category);
    }

    buildCharts(): void {
        this.buildPieChart();
        this.buildBarChart();
        this.buildLineChart();
    }

    private buildPieChart(): void {
        const data = this.expenseService.getExpensesByCategory();
        if (!this.pieCanvas) return;

        const chart = new Chart(this.pieCanvas.nativeElement, {
            type: 'doughnut',
            data: {
                labels: data.map(d => `${this.getCategoryIcon(d.category)} ${d.label}`),
                datasets: [{
                    data: data.map(d => d.total),
                    backgroundColor: data.map(d => d.color + 'cc'),
                    borderColor: data.map(d => d.color),
                    borderWidth: 2,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#8dafc8', padding: 16, font: { size: 12 } } },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ₱${(ctx.raw as number).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
                        }
                    }
                },
                cutout: '65%'
            }
        });
        this.charts.push(chart);
    }

    private buildBarChart(): void {
        const data = this.filter() === 'month'
            ? this.expenseService.getMonthlyTrends()
            : this.expenseService.getWeeklyTrends();

        if (!this.barCanvas) return;

        const labels = this.filter() === 'month'
            ? (data as { week: string; total: number }[]).map(d => d.week)
            : (data as { day: string; total: number }[]).map(d => d.day);

        const chart = new Chart(this.barCanvas.nativeElement, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Spending (₱)',
                    data: data.map(d => d.total),
                    backgroundColor: 'rgba(63,198,240,0.35)',
                    borderColor: '#3fc6f0',
                    borderWidth: 2,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(99,179,237,0.08)' }, ticks: { color: '#8dafc8' } },
                    y: { grid: { color: 'rgba(99,179,237,0.08)' }, ticks: { color: '#8dafc8', callback: v => '₱' + v } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ₱${(ctx.raw as number).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
                        }
                    }
                }
            }
        });
        this.charts.push(chart);
    }

    private buildLineChart(): void {
        const budget = this.allowanceService.getAllowanceAmount();
        const data = this.expenseService.getBalanceOverTime(budget);
        if (!this.lineCanvas) return;

        const chart = new Chart(this.lineCanvas.nativeElement, {
            type: 'line',
            data: {
                labels: data.map(d => d.date),
                datasets: [{
                    label: 'Balance (₱)',
                    data: data.map(d => d.balance),
                    borderColor: '#06d6a0',
                    backgroundColor: 'rgba(6,214,160,0.08)',
                    borderWidth: 2,
                    pointBackgroundColor: '#06d6a0',
                    pointRadius: 4,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(99,179,237,0.08)' }, ticks: { color: '#8dafc8', maxTicksLimit: 8 } },
                    y: { grid: { color: 'rgba(99,179,237,0.08)' }, ticks: { color: '#8dafc8', callback: v => '₱' + v } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ₱${(ctx.raw as number).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
                        }
                    }
                }
            }
        });
        this.charts.push(chart);
    }
}
