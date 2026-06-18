/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, Target, CheckCircle2, ShieldAlert } from 'lucide-react';
import { BudgetConfig } from '../core/entities/Expense';

interface BudgetSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BudgetConfig;
  onSave: (
    initialBalance: number,
    monthlyLimit: number
  ) => { success: boolean; errors?: Record<string, string> };
}

export function BudgetSettingsModal({ isOpen, onClose, config, onSave }: BudgetSettingsModalProps) {
  const [initialBalance, setInitialBalance] = useState<string>('');
  const [monthlyLimit, setMonthlyLimit] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync state whenever the configuration changes
  useEffect(() => {
    if (isOpen) {
      setInitialBalance(config.initialBalance.toString());
      setMonthlyLimit(config.monthlyLimit.toString());
      setErrors({});
      setIsSuccess(false);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSuccess(false);

    const balanceNum = parseFloat(initialBalance);
    const limitNum = parseFloat(monthlyLimit);

    const response = onSave(balanceNum, limitNum);
    if (!response.success && response.errors) {
      setErrors(response.errors);
    } else {
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 800);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          id="budget-modal-backdrop"
        />

        {/* Modal content box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          id="budget-modal-container"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-800" id="budget-modal-title">
                Configure Budget & Balance
              </h3>
              <p className="text-xs text-slate-500">Fine-tune your financial baseline and limits.</p>
            </div>
            <button
              id="budget-modal-close-btn"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" id="budget-settings-form">
            {/* Input: Initial / Current Balance */}
            <div>
              <label
                htmlFor="input-initial-balance"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Initial Account Balance ($)
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <DollarSign className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="initialBalance"
                  id="input-initial-balance"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="e.g. 5000.00"
                  className={`block w-full rounded-xl border ${
                    errors.initialBalance ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                  } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 transition-colors`}
                  required
                />
              </div>
              {errors.initialBalance && (
                <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-initial-balance">
                  <ShieldAlert className="mr-1 h-3 w-3" />
                  {errors.initialBalance}
                </p>
              )}
            </div>

            {/* Input: Monthly Overlimit Limit */}
            <div>
              <label
                htmlFor="input-monthly-limit"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Monthly Expense Limit ($)
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Target className="h-4.5 w-4.5 text-slate-400" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="monthlyLimit"
                  id="input-monthly-limit"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  placeholder="e.g. 1500.00"
                  className={`block w-full rounded-xl border ${
                    errors.monthlyLimit ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                  } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 transition-colors`}
                  required
                />
              </div>
              {errors.monthlyLimit && (
                <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-monthly-limit">
                  <ShieldAlert className="mr-1 h-3 w-3" />
                  {errors.monthlyLimit}
                </p>
              )}
            </div>

            {/* Security Notice: Clientside Sandboxed */}
            <div className="rounded-xl bg-slate-50 p-3 text-slate-500 border border-slate-100 flex items-start gap-2">
              <span className="text-xs leading-relaxed text-slate-500 font-normal">
                <strong>Data Protection:</strong> All changes are securely parameterized and sanitized. Values are bound dynamically to clientside database context blocks keeping your personal statements private.
              </span>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                id="cancel-budget-btn"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="save-budget-btn"
                className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all ${
                  isSuccess
                    ? 'bg-emerald-500 shadow-emerald-100'
                    : 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'
                } shadow-sm focus:outline-hidden ring-offset-2 focus:ring-2 focus:ring-slate-900`}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 animate-pulse" />
                    Saved Successfully
                  </>
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
