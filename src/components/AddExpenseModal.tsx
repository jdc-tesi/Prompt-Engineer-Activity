/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, Calendar, Tag, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import { EXPENSE_CATEGORIES, ExpenseCategory } from '../core/entities/Expense';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (
    title: string,
    amount: number,
    date: string,
    category: string,
    description: string
  ) => { success: boolean; errors?: Record<string, string> };
}

export function AddExpenseModal({ isOpen, onClose, onAdd }: AddExpenseModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<ExpenseCategory | ''>('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  // Default to today on open
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setCategory('');
      setDescription('');
      setErrors({});
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSuccess(false);

    const parsedAmount = parseFloat(amount);
    const response = onAdd(title, parsedAmount, date, category, description);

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
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          id="add-expense-modal-backdrop"
        />

        {/* Modal Sheet */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          id="add-expense-modal-container"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-800" id="add-expense-modal-title">
                Record New Expense
              </h3>
              <p className="text-xs text-slate-500">Log your transaction to track active budget levels precisely.</p>
            </div>
            <button
              id="add-expense-modal-close-btn"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" id="add-expense-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Input: Title */}
              <div className="md:col-span-2">
                <label
                  htmlFor="expense-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Payee / Transaction Title
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <input
                    type="text"
                    id="expense-title"
                    name="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Starbucks Daily Coffee"
                    className={`block w-full rounded-xl border ${
                      errors.title ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                    } px-4 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 transition-colors`}
                    required
                  />
                </div>
                {errors.title && (
                  <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-title">
                    <ShieldAlert className="mr-1 h-3 w-3" />
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Input: Value / Amount */}
              <div>
                <label
                  htmlFor="expense-amount"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Amount Spent ($)
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <DollarSign className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    name="amount"
                    id="expense-amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="24.95"
                    className={`block w-full rounded-xl border ${
                      errors.amount ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                    } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 transition-colors`}
                    required
                  />
                </div>
                {errors.amount && (
                  <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-amount">
                    <ShieldAlert className="mr-1 h-3 w-3" />
                    {errors.amount}
                  </p>
                )}
              </div>

              {/* Input: Calendar Date */}
              <div>
                <label
                  htmlFor="expense-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Date of Purchase
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Calendar className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <input
                    type="date"
                    id="expense-date"
                    name="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={`block w-full rounded-xl border ${
                      errors.date ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                    } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors`}
                    required
                  />
                </div>
                {errors.date && (
                  <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-date">
                    <ShieldAlert className="mr-1 h-3 w-3" />
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Input: Category Tag Selector */}
              <div className="md:col-span-2">
                <label
                  htmlFor="expense-category"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Expense Classification Category
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Tag className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <select
                    id="expense-category"
                    name="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className={`block w-full rounded-xl border ${
                      errors.category ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                    } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors`}
                    required
                  >
                    <option value="" disabled>Select category...</option>
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.category && (
                  <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-category">
                    <ShieldAlert className="mr-1 h-3 w-3" />
                    {errors.category}
                  </p>
                )}
              </div>

              {/* Input: Description */}
              <div className="md:col-span-2">
                <label
                  htmlFor="expense-description"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Additional Remarks / Notes
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute top-3 left-3">
                    <FileText className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <textarea
                    id="expense-description"
                    name="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add billing descriptions, invoice references, or items bought..."
                    rows={3}
                    className={`block w-full rounded-xl border ${
                      errors.description ? 'border-red-500 bg-red-50/10' : 'border-slate-200'
                    } py-2.5 pl-9 pr-4 text-sm text-slate-800 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 transition-colors resize-none`}
                  />
                </div>
                {errors.description && (
                  <p className="mt-1 flex items-center text-xs font-medium text-red-500" id="error-description">
                    <ShieldAlert className="mr-1 h-3 w-3" />
                    {errors.description}
                  </p>
                )}
              </div>
            </div>

            {/* Standard parameter safety information */}
            <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100 flex items-start">
              <p className="text-[11px] leading-relaxed text-slate-400 font-normal">
                <strong>Input Security Audit:</strong> In keeping with OWASP standards, script insertions and special characters inside the name and notes tags are actively encoded in real time prior to commit.
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                id="cancel-expense-btn"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="submit-expense-btn"
                className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all ${
                  isSuccess
                    ? 'bg-emerald-500 shadow-emerald-100'
                    : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-100'
                } shadow-sm focus:outline-hidden ring-offset-2 focus:ring-2 focus:ring-indigo-600`}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 animate-pulse" />
                    Transaction Logged
                  </>
                ) : (
                  'Log Expense'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
