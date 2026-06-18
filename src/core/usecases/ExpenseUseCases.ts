/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Expense,
  BudgetConfig,
  validateExpense,
  validateBudgetConfig,
  sanitizeString,
} from '../entities/Expense';
import { IExpenseRepository } from './IExpenseRepository';

export interface ExpenseStats {
  initialBalance: number;
  currentBalance: number;
  totalExpenses: number;
  monthlyLimit: number;
  overlimitAmount: number;
  isOverlimit: boolean;
  categoryBreakdown: { category: string; amount: number; percentage: number }[];
  dailySpendSummary: { date: string; amount: number }[];
}

/**
 * UseCase: Fetch list of sorted expenses.
 */
export class GetExpensesUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(): Expense[] {
    return this.repo.getExpenses().sort((a, b) => b.date.localeCompare(a.date));
  }
}

/**
 * UseCase: Create and write down an expense safely.
 */
export class AddExpenseUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(
    title: string,
    amount: number,
    date: string,
    category: string,
    description: string
  ): { success: boolean; errors?: Record<string, string> } {
    const titleSanitized = sanitizeString(title);
    const descriptionSanitized = sanitizeString(description);

    const validation = validateExpense(
      titleSanitized,
      amount,
      date,
      category,
      descriptionSanitized
    );
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    const newExpense: Expense = {
      id: `exp_${Math.random().toString(36).substring(2, 11)}`,
      title: titleSanitized,
      amount,
      date,
      category,
      description: descriptionSanitized,
      createdAt: new Date().toISOString(),
    };

    this.repo.saveExpense(newExpense);
    return { success: true };
  }
}

/**
 * UseCase: Remove an expense.
 */
export class DeleteExpenseUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(id: string): void {
    this.repo.deleteExpense(id);
  }
}

/**
 * UseCase: Fetch current configure parameter of budget.
 */
export class GetBudgetConfigUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(): BudgetConfig {
    return this.repo.getBudgetConfig();
  }
}

/**
 * UseCase: Update current parameters of budget configuration.
 */
export class UpdateBudgetConfigUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(
    initialBalance: number,
    monthlyLimit: number
  ): { success: boolean; errors?: Record<string, string> } {
    const validation = validateBudgetConfig(initialBalance, monthlyLimit);
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    this.repo.saveBudgetConfig({ initialBalance, monthlyLimit });
    return { success: true };
  }
}

/**
 * UseCase: Compute dynamic, real-time analytics aggregation.
 */
export class CalculateStatsUseCase {
  constructor(private repo: IExpenseRepository) {}

  execute(): ExpenseStats {
    const expenses = this.repo.getExpenses();
    const config = this.repo.getBudgetConfig();

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const currentBalance = config.initialBalance - totalExpenses;
    const overlimitAmount =
      totalExpenses > config.monthlyLimit ? totalExpenses - config.monthlyLimit : 0;
    const isOverlimit = totalExpenses > config.monthlyLimit;

    // Generate accurate category percentage mapping
    const categoriesMap: Record<string, number> = {};
    expenses.forEach((exp) => {
      categoriesMap[exp.category] = (categoriesMap[exp.category] || 0) + exp.amount;
    });

    const categoryBreakdown = Object.entries(categoriesMap)
      .map(([category, amount]) => {
        const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
        return {
          category,
          amount,
          percentage: parseFloat(percentage.toFixed(1)),
        };
      })
      .sort((a, b) => b.amount - a.amount);

    // Group daily expenses
    const dailyMap: Record<string, number> = {};
    expenses.forEach((exp) => {
      dailyMap[exp.date] = (dailyMap[exp.date] || 0) + exp.amount;
    });

    const dailySpendSummary = Object.entries(dailyMap)
      .map(([date, amount]) => ({
        date,
        amount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      initialBalance: config.initialBalance,
      currentBalance,
      totalExpenses,
      monthlyLimit: config.monthlyLimit,
      overlimitAmount,
      isOverlimit,
      categoryBreakdown,
      dailySpendSummary,
    };
  }
}
