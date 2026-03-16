export interface User {
    uid: string;
    email: string;
    displayName: string;
    createdAt: Date;
}

export interface Expense {
    id?: string;
    uid: string;
    category: ExpenseCategory;
    amount: number;
    date: string;   
    notes: string;
    createdAt: Date;
}

export type ExpenseCategory = 'food' | 'transport' | 'school' | 'hostel' | 'leisure';

export interface CategoryInfo {
    key: ExpenseCategory;
    label: string;
    iconSvg: string;
    color: string;
    cssClass: string;
}

export const CATEGORIES: CategoryInfo[] = [
    { 
        key: 'food', 
        label: 'Food', 
        iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>', 
        color: '#f4813f', 
        cssClass: 'cat-food' 
    },
    { 
        key: 'transport', 
        label: 'Transportation', 
        iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="8" rx="2"/><path d="M3 11V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><circle cx="8" cy="19" r="2"/><circle cx="16" cy="19" r="2"/></svg>', 
        color: '#3fc6f0', 
        cssClass: 'cat-transport' 
    },
    { 
        key: 'school', 
        label: 'Textbooks / Tuition', 
        iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>', 
        color: '#7c3aed', 
        cssClass: 'cat-school' 
    },
    { 
        key: 'hostel', 
        label: 'Hostel Fees', 
        iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', 
        color: '#06d6a0', 
        cssClass: 'cat-hostel' 
    },
    { 
        key: 'leisure', 
        label: 'Leisure', 
        iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>', 
        color: '#ffd166', 
        cssClass: 'cat-leisure' 
    },
];

export function getCategoryIcon(category: ExpenseCategory): string {
    const cat = CATEGORIES.find(c => c.key === category);
    return cat ? cat.iconSvg : '';
}

export interface Allowance {
    uid: string;
    amount: number;
    type: 'daily' | 'weekly';
    sources: AllowanceSource[];
    updatedAt: Date;
}

export type AllowanceSource = 'allowance' | 'scholarship' | 'parttime';

export interface FinancialTip {
    icon: string;
    title: string;
    body: string;
}

export const FINANCIAL_TIPS: FinancialTip[] = [
    { icon: '💸', title: 'Track Every Peso', body: 'Even small purchases add up. Log every expense, no matter how small.' },
    { icon: '📅', title: 'Set Weekly Goals', body: 'Break your allowance into weekly limits to avoid overspending early.' },
    { icon: '🍜', title: 'Pack Your Lunch', body: 'Bringing food from home can save you ₱50–₱100 per day on meals.' },
    { icon: '🚶‍♂️', title: 'Walk When Possible', body: 'Short distances? Walking saves transport money and keeps you healthy.' },
    { icon: '⏳', title: 'Avoid Impulse Buys', body: 'Wait 24 hours before purchasing non-essential items.' },
    { icon: '💰', title: 'Pay Yourself First', body: 'Set aside savings the moment you receive your allowance.' },
    { icon: '🔎', title: 'Compare Prices', body: 'Check multiple sources before buying school supplies or gadgets.' },
    { icon: '☕️', title: 'Limit Coffee Runs', body: 'Making coffee at home instead of buying saves hundreds monthly.' },
];

export type BudgetStatus = 'safe' | 'warning' | 'danger' | 'critical';

export function getBudgetStatus(percent: number): BudgetStatus {
    if (percent >= 100) return 'critical';
    if (percent >= 90) return 'danger';
    if (percent >= 75) return 'warning';
    return 'safe';
}
