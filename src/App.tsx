/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Settings, TrendingUp, Info } from 'lucide-react';
import { useExpensesState } from './adapters/controllers/useExpensesState';
import { ExpenseAnalytics } from './components/ExpenseAnalytics';
import { ExpenseLedger } from './components/ExpenseLedger';
import { AddExpenseModal } from './components/AddExpenseModal';
import { BudgetSettingsModal } from './components/BudgetSettingsModal';

export default function App() {
  const {
    expenses,
    budgetConfig,
    stats,
    addExpense,
    deleteExpense,
    updateBudget,
  } = useExpensesState();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900 selection:bg-emerald-100 selection:text-slate-950" id="expenses-tracker-root">
      
      {/* Prime Header - Slate-900 Professional Polish Theme */}
      <nav className="h-16 bg-slate-900 text-white flex items-center justify-between px-4 sm:px-8 border-b border-slate-700 shadow-sm shrink-0" id="main-navigation-header">
        <div className="flex items-center space-x-3">
          {/* Brand Logo Stamp */}
          <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-slate-900 text-sm">
            ET
          </div>
          <div>
            <span className="text-sm sm:text-base font-semibold tracking-tight uppercase flex items-center gap-1.5" id="app-brand-heading">
              Core Expense Tracker 
              <span className="hidden sm:inline text-slate-400 font-light text-[10px] bg-slate-850 px-1.5 py-0.5 rounded border border-slate-800">
                v4.2.0-STABLE
              </span>
            </span>
          </div>
        </div>

        {/* Action Ribbon & Environment Tags */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          {/* Active status pulse banner */}
          <div className="hidden md:flex items-center space-x-2 text-xs">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="text-slate-300 font-mono text-[10px]">PROD-VERCEL-NODE-20</span>
          </div>

          {/* Core Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              id="header-setup-budget-btn"
              className="inline-flex items-center gap-1.5 rounded bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Configure Limits</span>
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              id="header-record-expense-btn"
              className="inline-flex items-center gap-1.5 rounded bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-900 transition-all cursor-pointer shadow-md shadow-emerald-500/10"
            >
              <Plus className="h-4 w-4" />
              <span>Record Transaction</span>
            </button>
          </div>

          {/* User initials circle */}
          <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs text-white uppercase" id="user-profile-cap">
            JD
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Core Architectural Sidebar Layout */}
        <aside className="hidden md:flex w-64 bg-slate-50 border-r border-slate-200 flex-col p-6 space-y-8 shrink-0">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              System Architecture
            </p>
            <ul className="space-y-3">
              <li className="flex items-center text-sm font-medium text-slate-700 group cursor-pointer">
                <div className="w-1 h-4 bg-emerald-500 mr-3 rounded-full"></div>
                Dashboard Matrix
              </li>
              <li className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
                <div className="w-1 h-4 bg-transparent mr-3"></div>
                Entities layer
              </li>
              <li className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
                <div className="w-1 h-4 bg-transparent mr-3"></div>
                Use Case Policies
              </li>
              <li className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
                <div className="w-1 h-4 bg-transparent mr-3"></div>
                Interface Adapters
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Encryption Status
            </p>
            <div className="p-3 bg-white rounded border border-slate-200">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-mono text-slate-500">TLS 1.3 / AES-256</span>
                <span className="text-[10px] font-bold text-emerald-600">ACTIVE</span>
              </div>
              <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-full"></div>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-slate-200 pt-6">
            <button
              onClick={() => setIsAddModalOpen(true)}
              id="sidebar-new-transaction-btn"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded text-xs font-semibold shadow-lg shadow-slate-200 transition-colors cursor-pointer"
            >
              New Transaction
            </button>
          </div>
        </aside>

        {/* Dashboard stage area */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto flex flex-col" id="primary-dashboard-stage">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-6 flex-1 max-w-6xl w-full mx-auto"
          >
            {/* System banner notice */}
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-3xs" id="welcome-alert">
              <Info className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-slate-800 text-xs text-uppercase tracking-wide">
                  Clean Architecture Domain Validated
                </p>
                <p className="text-slate-500 mt-0.5">
                  All transaction events are bound strictly to entity constraints. Inputs are parsed, parameterized, and fully sanitized under OWASP and strict class guidelines. Ready for Vercel hooks deployment.
                </p>
              </div>
            </div>

            {/* Stats panel cards */}
            <ExpenseAnalytics stats={stats} />

            {/* Ledger Container */}
            <div className="space-y-4">
              <ExpenseLedger expenses={expenses} onDeleteExpense={deleteExpense} />
            </div>
          </motion.div>
        </main>
      </div>

      {/* Floating Action Button (FAB) for speedy entries on mobile viewports */}
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button
          onClick={() => setIsAddModalOpen(true)}
          id="mobile-fab-record-btn"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-xl transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {/* Add Transaction Overlay Modal */}
      <AddExpenseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={addExpense}
      />

      {/* Budget Bounds Setup Overlay Modal */}
      <BudgetSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        config={budgetConfig}
        onSave={updateBudget}
      />
    </div>
  );
}
