/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  description: string;
  createdAt: string;
}

export interface BudgetConfig {
  initialBalance: number;
  monthlyLimit: number; // Overlimit threshold
}

export type ExpenseCategory =
  | 'Food & Drinks'
  | 'Rent & Utilities'
  | 'Shopping & Lifestyle'
  | 'Transportation'
  | 'Entertainment'
  | 'Health & Insurance'
  | 'Education & Learning'
  | 'Others';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Drinks',
  'Rent & Utilities',
  'Shopping & Lifestyle',
  'Transportation',
  'Entertainment',
  'Health & Insurance',
  'Education & Learning',
  'Others',
];

/**
 * Domain Rule: Validate expense parameters.
 * Strictly checks ranges and properties to maintain integer safety and prevent input abuse.
 */
export function validateExpense(
  title: string,
  amount: number,
  date: string,
  category: string,
  description: string
): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const cleanTitle = title.trim();
  if (!cleanTitle) {
    errors.title = 'Title is required';
  } else if (cleanTitle.length > 100) {
    errors.title = 'Title must not exceed 100 characters';
  }

  if (isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than zero';
  } else if (amount > 10000000) {
    errors.amount = 'Amount must be realistic (cannot exceed 10,000,000)';
  }

  if (!date) {
    errors.date = 'Date is required';
  } else {
    const timestamp = Date.parse(date);
    if (isNaN(timestamp)) {
      errors.date = 'Invalid date format';
    }
  }

  if (!category) {
    errors.category = 'Category is required';
  } else if (!EXPENSE_CATEGORIES.includes(category as ExpenseCategory)) {
    errors.category = 'Selected class categorized as invalid';
  }

  if (description && description.length > 500) {
    errors.description = 'Description must not exceed 500 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Domain Rule: Validate budget configuration bounds
 */
export function validateBudgetConfig(
  initialBalance: number,
  monthlyLimit: number
): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (isNaN(initialBalance) || initialBalance < 0) {
    errors.initialBalance = 'Current balance state must be a positive amount or zero';
  } else if (initialBalance > 100000000) {
    errors.initialBalance = 'Initial balance is unrealistically high';
  }

  if (isNaN(monthlyLimit) || monthlyLimit < 0) {
    errors.monthlyLimit = 'Monthly limit threshold state must be positive or zero';
  } else if (monthlyLimit > 100000000) {
    errors.monthlyLimit = 'Monthly limit budget threshold is unrealistically high';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Secure Input Sanitizer for preventing HTML injection or script execution.
 * To satisfy security mandates (Input/Output sanitization) at adapter boundaries.
 */
export function sanitizeString(input: string): string {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}
