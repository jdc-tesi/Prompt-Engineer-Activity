/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  Trash2,
  Calendar,
  XCircle,
  Tag,
  ArrowUpDown,
  FileSpreadsheet,
} from 'lucide-react';
import { Expense, EXPENSE_CATEGORIES } from '../core/entities/Expense';

interface ExpenseLedgerProps {
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
}

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export function ExpenseLedger({ expenses, onDeleteExpense }: ExpenseLedgerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  // Multi-field search and category filtration
  const filteredAndSortedExpenses = useMemo(() => {
    let result = [...expenses];

    // Apply Search
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(
        (exp) =>
          exp.title.toLowerCase().includes(query) ||
          exp.description.toLowerCase().includes(query)
      );
    }

    // Apply Category
    if (selectedCategory) {
      result = result.filter((exp) => exp.category === selectedCategory);
    }

    // Apply Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'date-desc':
         default:
          return b.date.localeCompare(a.date);
      }
    });

    return result;
  }, [expenses, searchTerm, selectedCategory, sortBy]);

  // Reset filter helpers
  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSortBy('date-desc');
  };

  // Safe currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  // Safe category colors
  const categoryIndicatorColors: Record<string, string> = {
    'Food & Drinks': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'Rent & Utilities': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'Shopping & Lifestyle': 'bg-rose-50 text-rose-700 border-rose-100',
    Transportation: 'bg-amber-50 text-amber-700 border-amber-100',
    Entertainment: 'bg-violet-50 text-violet-700 border-violet-100',
    'Health & Insurance': 'bg-teal-50 text-teal-700 border-teal-100',
    'Education & Learning': 'bg-sky-50 text-sky-700 border-sky-100',
    Others: 'bg-slate-50 text-slate-700 border-slate-100',
  };

  const getCatBadgeClass = (category: string) => {
    return categoryIndicatorColors[category] || categoryIndicatorColors['Others'];
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" id="expense-ledger-container">
      {/* Search and Filters Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-800" id="ledger-panel-title">
            Expense Transaction Ledger
          </h3>
          <p className="text-xs text-slate-500">Search, filter, and audit recorded expenditures.</p>
        </div>

        {/* Action button: export summary concept */}
        {expenses.length > 0 && (
          <button
            onClick={handleClearFilters}
            id="clear-all-filters-btn"
            className="flex items-center gap-1.5 self-start md:self-auto rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Control Filters Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6" id="ledger-control-filters">
        {/* Search Input */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            id="ledger-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions..."
            className="block w-full rounded border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-500 focus:outline-hidden focus:ring-1 focus:ring-slate-500 transition-colors"
          />
        </div>

        {/* Category Dropdown */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Filter className="h-4 w-4 text-slate-400" />
          </div>
          <select
            id="ledger-category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="block w-full rounded border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-slate-500 focus:outline-hidden focus:ring-1 focus:ring-slate-500 transition-colors"
          >
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting Toggle */}
        <div className="relative sm:col-span-2 md:col-span-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <ArrowUpDown className="h-4 w-4 text-slate-400" />
          </div>
          <select
            id="ledger-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="block w-full rounded border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-slate-500 focus:outline-hidden focus:ring-1 focus:ring-slate-500 transition-colors"
          >
            <option value="date-desc">Sort by Date: Newest First</option>
            <option value="date-asc">Sort by Date: Oldest First</option>
            <option value="amount-desc">Sort by Price: Highest First</option>
            <option value="amount-asc">Sort by Price: Lowest First</option>
          </select>
        </div>
      </div>

      {/* Ledger Desktop Table / Mobile Card Stack */}
      <div className="overflow-x-auto" id="ledger-list-wrapper">
        {filteredAndSortedExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center text-slate-400 border border-dashed border-slate-200 rounded-lg" id="ledger-empty-state">
            <XCircle className="mb-2 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No records found matching filters</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">Try broadening your keywords, choosing another category, or writing new expenses.</p>
            {(searchTerm || selectedCategory) && (
              <button
                onClick={handleClearFilters}
                className="mt-4 rounded bg-slate-900 border border-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-all cursor-pointer"
              >
                Reset active search query
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <table className="hidden md:table w-full border-collapse text-left" id="ledger-desktop-table">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Transaction / Target</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-3 relative">Price</th>
                  <th className="py-3 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                <AnimatePresence initial={false}>
                  {filteredAndSortedExpenses.map((exp) => (
                    <motion.tr
                      key={exp.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.15 }}
                      className="group hover:bg-slate-50/50 transition-colors"
                    >
                      {/* Name + Description */}
                      <td className="py-3.5 px-4 max-w-md">
                        <div>
                          <p className="font-semibold text-slate-800 capitalize leading-snug">
                            {exp.title}
                          </p>
                          {exp.description && (
                            <p className="text-xs text-slate-400 mt-0.5 font-normal leading-normal truncate group-hover:text-clip group-hover:whitespace-normal max-w-xs xl:max-w-md">
                              {exp.description}
                            </p>
                          )}
                        </div>
                      </td>
                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold ${getCatBadgeClass(exp.category)}`}>
                          {exp.category}
                        </span>
                      </td>
                      {/* Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500 font-mono">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {exp.date}
                        </span>
                      </td>
                      {/* Amount */}
                      <td className="py-3.5 px-3 whitespace-nowrap font-mono font-bold text-slate-800">
                        {formatCurrency(exp.amount)}
                      </td>
                      {/* Action */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => onDeleteExpense(exp.id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer opacity-80 group-hover:opacity-100"
                          title="Delete transaction definition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>

            {/* Mobile Cards Stack View */}
            <div className="grid grid-cols-1 gap-3 md:hidden" id="ledger-mobile-cards">
              <AnimatePresence initial={false}>
                {filteredAndSortedExpenses.map((exp) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="rounded-lg border border-slate-200 bg-slate-50/40 p-4 space-y-3 relative overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-slate-800 text-sm cut-text capitalize leading-tight">
                            {exp.title}
                          </h4>
                          <span className="inline-block mt-1 text-[10px] text-slate-400 font-mono">
                            {exp.date}
                          </span>
                        </div>
                        <span className="text-sm font-mono font-bold text-slate-900 whitespace-nowrap">
                          {formatCurrency(exp.amount)}
                        </span>
                      </div>

                      {/* Notes / Description */}
                      {exp.description && (
                        <p className="text-xs text-slate-400 mt-2 bg-white/70 p-2 rounded-lg border border-slate-50 line-clamp-2">
                          {exp.description}
                        </p>
                      )}
                    </div>

                    {/* Footer Category Badge & Delete Button */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getCatBadgeClass(exp.category)}`}>
                        {exp.category}
                      </span>
                      <button
                        onClick={() => onDeleteExpense(exp.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all cursor-pointer"
                        title="Delete transaction definition"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
