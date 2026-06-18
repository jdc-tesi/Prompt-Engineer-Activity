/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense, BudgetConfig } from '../../core/entities/Expense';
import { IExpenseRepository } from '../../core/usecases/IExpenseRepository';

const EXPENSES_STORAGE_KEY = 'expenses_tracker_records';
const BUDGET_STORAGE_KEY = 'expenses_tracker_budget_config';

/**
 * Sample historical data to render elegant graphs and active budget bounds immediately
 */
const SAMPLE_EXPENSES: Expense[] = [
  {
    id: 'exp_init_1',
    title: 'Whole Foods Grocery Run',
    amount: 145.50,
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 4 days ago
    category: 'Food & Drinks',
    description: 'Fresh organic greens, salmon fillets, and weekly breakfast supplies.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp_init_2',
    title: 'Monthly High-Speed Fiber Internet',
    amount: 89.00,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days ago
    category: 'Rent & Utilities',
    description: 'Apt 4B fiber optics monthly subscription cost.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp_init_3',
    title: 'Tailored Wool Coat',
    amount: 320.00,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
    category: 'Shopping & Lifestyle',
    description: 'Classic navy wool overcoat for upcoming winter travel.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp_init_4',
    title: 'Premium Ride-Share Commute',
    amount: 34.20,
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day ago
    category: 'Transportation',
    description: 'Office commute during heavy morning rainfall.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp_init_5',
    title: 'Jazz Lounge Weekend Ticket',
    amount: 65.00,
    date: new Date().toISOString().split('T')[0], // Today
    category: 'Entertainment',
    description: 'Weekend ticket and drink token at Blue Note Lounge.',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_BUDGET_CONFIG: BudgetConfig = {
  initialBalance: 2500.00, // Starts with a robust balance pool
  monthlyLimit: 600.00     // Set a strict overlimit threshold at $600 to trigger alerts nicely
};

export class LocalStorageExpenseRepository implements IExpenseRepository {
  /**
   * Reads from browser storage and safeguards output with strict structural checks.
   */
  getExpenses(): Expense[] {
    try {
      const stored = localStorage.getItem(EXPENSES_STORAGE_KEY);
      if (!stored) {
        // Prepopulate with elegant sample transactions
        localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(SAMPLE_EXPENSES));
        return SAMPLE_EXPENSES;
      }

      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        return SAMPLE_EXPENSES;
      }

      // Safeguard against broken format entries
      return parsed.filter((item): item is Expense => {
        return (
          item &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.amount === 'number' &&
          typeof item.date === 'string' &&
          typeof item.category === 'string'
        );
      });
    } catch {
      return SAMPLE_EXPENSES;
    }
  }

  saveExpense(expense: Expense): void {
    try {
      const current = this.getExpenses();
      const existingIndex = current.findIndex((exp) => exp.id === expense.id);

      if (existingIndex > -1) {
        current[existingIndex] = { ...expense };
      } else {
        current.push(expense);
      }

      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(current));
    } catch (e) {
      console.error('Failed to securely persist expense records to localStorage:', e);
    }
  }

  deleteExpense(id: string): void {
    try {
      const current = this.getExpenses();
      const updated = current.filter((exp) => exp.id !== id);
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete expense record in localStorage:', e);
    }
  }

  getBudgetConfig(): BudgetConfig {
    try {
      const stored = localStorage.getItem(BUDGET_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(DEFAULT_BUDGET_CONFIG));
        return DEFAULT_BUDGET_CONFIG;
      }

      const parsed = JSON.parse(stored);
      if (
        parsed &&
        typeof parsed.initialBalance === 'number' &&
        typeof parsed.monthlyLimit === 'number'
      ) {
        return parsed as BudgetConfig;
      }

      return DEFAULT_BUDGET_CONFIG;
    } catch {
      return DEFAULT_BUDGET_CONFIG;
    }
  }

  saveBudgetConfig(config: BudgetConfig): void {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save budget boundary parameters:', e);
    }
  }
}
