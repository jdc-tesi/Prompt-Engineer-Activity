/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, BudgetConfig } from '../../core/entities/Expense';
import { LocalStorageExpenseRepository } from '../repositories/LocalStorageExpenseRepository';
import {
  GetExpensesUseCase,
  AddExpenseUseCase,
  DeleteExpenseUseCase,
  GetBudgetConfigUseCase,
  UpdateBudgetConfigUseCase,
  CalculateStatsUseCase,
  ExpenseStats,
} from '../../core/usecases/ExpenseUseCases';

/**
 * Controller Hook linking clean domain core use cases to react UI states.
 */
export function useExpensesState() {
  // Pure structural instances preserved within component lifetime
  const repo = useMemo(() => new LocalStorageExpenseRepository(), []);

  const getExpensesUseCase = useMemo(() => new GetExpensesUseCase(repo), [repo]);
  const addExpenseUseCase = useMemo(() => new AddExpenseUseCase(repo), [repo]);
  const deleteExpenseUseCase = useMemo(() => new DeleteExpenseUseCase(repo), [repo]);
  const getBudgetUseCase = useMemo(() => new GetBudgetConfigUseCase(repo), [repo]);
  const updateBudgetUseCase = useMemo(() => new UpdateBudgetConfigUseCase(repo), [repo]);
  const calculateStatsUseCase = useMemo(() => new CalculateStatsUseCase(repo), [repo]);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgetConfig, setBudgetConfig] = useState<BudgetConfig>({
    initialBalance: 0,
    monthlyLimit: 0,
  });
  const [stats, setStats] = useState<ExpenseStats | null>(null);

  /**
   * Action: Core synchronization routine
   */
  const loadData = useCallback(() => {
    const list = getExpensesUseCase.execute();
    const config = getBudgetUseCase.execute();
    const computedStats = calculateStatsUseCase.execute();

    setExpenses(list);
    setBudgetConfig(config);
    setStats(computedStats);
  }, [getExpensesUseCase, getBudgetUseCase, calculateStatsUseCase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /**
   * Controller Action: Store expense transaction
   */
  const handleAddExpense = useCallback(
    (title: string, amount: number, date: string, category: string, description: string) => {
      const outcome = addExpenseUseCase.execute(title, amount, date, category, description);
      if (outcome.success) {
        loadData();
      }
      return outcome;
    },
    [addExpenseUseCase, loadData]
  );

  /**
   * Controller Action: Remove expense transaction
   */
  const handleDeleteExpense = useCallback(
    (id: string) => {
      deleteExpenseUseCase.execute(id);
      loadData();
    },
    [deleteExpenseUseCase, loadData]
  );

  /**
   * Controller Action: Rewrite budget bounds configuration
   */
  const handleUpdateBudget = useCallback(
    (initialBalance: number, monthlyLimit: number) => {
      const outcome = updateBudgetUseCase.execute(initialBalance, monthlyLimit);
      if (outcome.success) {
        loadData();
      }
      return outcome;
    },
    [updateBudgetUseCase, loadData]
  );

  return {
    expenses,
    budgetConfig,
    stats,
    addExpense: handleAddExpense,
    deleteExpense: handleDeleteExpense,
    updateBudget: handleUpdateBudget,
    refreshSnapshot: loadData,
  };
}
export type ExpensesStateController = ReturnType<typeof useExpensesState>;
