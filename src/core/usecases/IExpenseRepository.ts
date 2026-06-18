/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense, BudgetConfig } from '../entities/Expense';

export interface IExpenseRepository {
  /**
   * Fetch all recorded expenses.
   */
  getExpenses(): Expense[];

  /**
   * Save a single expense (creates deep copy or creates new entry if not existing).
   */
  saveExpense(expense: Expense): void;

  /**
   * Delete a single expense by unique ID.
   */
  deleteExpense(id: string): void;

  /**
   * Fetch system-wide budget and initial balance configuration.
   */
  getBudgetConfig(): BudgetConfig;

  /**
   * Persist budget configuration securely.
   */
  saveBudgetConfig(config: BudgetConfig): void;
}
