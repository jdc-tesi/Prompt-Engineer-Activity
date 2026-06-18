/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
  TrendingDown,
  CalendarCheck2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { ExpenseStats } from '../core/usecases/ExpenseUseCases';

interface ExpenseAnalyticsProps {
  stats: ExpenseStats | null;
}

export function ExpenseAnalytics({ stats }: ExpenseAnalyticsProps) {
  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-400">
        Analyzing financial statement data...
      </div>
    );
  }

  const {
    initialBalance,
    currentBalance,
    totalExpenses,
    monthlyLimit,
    overlimitAmount,
    isOverlimit,
    categoryBreakdown,
    dailySpendSummary,
  } = stats;

  // Calculate percentage of budget used
  const budgetDepletionPercentage = useMemo(() => {
    if (monthlyLimit <= 0) return 0;
    const pct = (totalExpenses / monthlyLimit) * 100;
    return Math.min(100, Math.max(0, parseFloat(pct.toFixed(1))));
  }, [totalExpenses, monthlyLimit]);

  // Format currency helper
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  // Human friendly category colors mapping
  const categoryColors: Record<string, { bg: string; fill: string; dot: string }> = {
    'Food & Drinks': { bg: 'bg-emerald-500/10', fill: 'bg-emerald-500', dot: 'bg-emerald-500' },
    'Rent & Utilities': { bg: 'bg-indigo-500/10', fill: 'bg-indigo-500', dot: 'bg-indigo-500' },
    'Shopping & Lifestyle': { bg: 'bg-rose-500/10', fill: 'bg-rose-500', dot: 'bg-rose-500' },
    Transportation: { bg: 'bg-amber-500/10', fill: 'bg-amber-500', dot: 'bg-amber-500' },
    Entertainment: { bg: 'bg-violet-500/10', fill: 'bg-violet-500', dot: 'bg-violet-500' },
    'Health & Insurance': { bg: 'bg-teal-500/10', fill: 'bg-teal-500', dot: 'bg-teal-500' },
    'Education & Learning': { bg: 'bg-sky-500/10', fill: 'bg-sky-500', dot: 'bg-sky-500' },
    Others: { bg: 'bg-slate-500/10', fill: 'bg-slate-500', dot: 'bg-slate-500' },
  };

  const getCatColor = (category: string) => {
    return categoryColors[category] || categoryColors['Others'];
  };

  // Chart data format preparation
  const chartData = useMemo(() => {
    if (dailySpendSummary.length === 0) return [{ date: 'No Data', spent: 0 }];
    return dailySpendSummary.map((item) => {
      // Reformat YYYY-MM-DD into short human readable date eg "Jun 15"
      const dateParts = item.date.split('-');
      let dateLabel = item.date;
      if (dateParts.length === 3) {
        const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
        if (!isNaN(dateObj.getTime())) {
          dateLabel = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
      }
      return {
        date: dateLabel,
        spent: item.amount,
      };
    });
  }, [dailySpendSummary]);

  // Chart custom tooltip formatter
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-100 bg-slate-900/95 p-3 text-xs text-white shadow-xl backdrop-blur-md">
          <p className="font-semibold text-slate-300">{payload[0].payload.date}</p>
          <p className="mt-1 font-mono text-sm font-semibold text-emerald-400">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="expense-analytics-dashboard">
      {/* 3-Column Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Account Balance Pool */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden"
          id="stat-card-balance"
        >
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Current Balance
          </p>
          <div
            className={`text-3xl font-bold tracking-tight ${
              currentBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
            id="balance-amount-display"
          >
            {formatCurrency(currentBalance)}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono">
            <span className="text-slate-400">Base Pool: {formatCurrency(initialBalance)}</span>
            {currentBalance >= 0 ? (
              <span className="text-emerald-600 font-bold">STABLE</span>
            ) : (
              <span className="text-rose-500 font-bold">OVERDRAWN</span>
            )}
          </div>
        </motion.div>

        {/* Card 2: Total Month Expenses / Daily Budget */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden"
          id="stat-card-expenses"
        >
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Total Logged Expenses
          </p>
          <div className="text-3xl font-bold text-slate-900 tracking-tight" id="total-expense-amount">
            {formatCurrency(totalExpenses)}
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">
            Usage: {budgetDepletionPercentage}% of capacity
          </p>
        </motion.div>

        {/* Card 3: Boundary / Overlimit Delta Status */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2 }}
          className={`p-5 rounded-lg border shadow-sm transition-colors ${
            isOverlimit
              ? 'bg-rose-50 border-rose-100 border-l-4 border-l-rose-500'
              : 'bg-white border-slate-200'
          }`}
          id="stat-card-limit"
        >
          {isOverlimit ? (
            <div>
              <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider mb-1">
                Overlimit Delta
              </p>
              <div className="text-3xl font-bold text-rose-700 tracking-tight" id="overlimit-amount-display">
                {formatCurrency(overlimitAmount)}
              </div>
              <p className="text-[10px] text-rose-500 mt-2 font-mono">
                THRESHOLD EXCEEDED: LIMIT_ALARM
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Available Budget Room
              </p>
              <div className="text-3xl font-bold text-slate-900 tracking-tight" id="underlimit-amount-display">
                {formatCurrency(monthlyLimit - totalExpenses)}
              </div>
              <div className="mt-2 text-[10px] text-emerald-600 font-mono">
                🟢 ACTIVE_LIMIT: {formatCurrency(monthlyLimit)}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Main Plot Graphic Panel & Category Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plot: Spending Progression */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-800" id="trend-plot-title">
                Daily Expenditure Velocity
              </h3>
              <p className="text-xs text-slate-500">Timeline view of spent cash flows.</p>
            </div>
            {dailySpendSummary.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-100 px-2.5 py-1 text-xs font-mono text-slate-600">
                <CalendarCheck2 className="h-3.5 w-3.5 text-slate-400" />
                Active Ledger Period
              </span>
            )}
          </div>

          <div className="h-72 w-full text-slate-700" id="spend-chart-container">
            {dailySpendSummary.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <TrendingDown className="mb-2 h-8 w-8 text-slate-300" />
                <p className="text-sm font-medium">No ledger records created yet</p>
                <p className="text-xs text-slate-400">Add an expense to start compiling timeline graphs.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis
                    tickFormatter={(val) => `$${val}`}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSpent)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Panel: Category Allocation Breakdown */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs flex flex-col">
          <div className="mb-6">
            <h3 className="font-display text-base font-semibold text-slate-800" id="category-panel-title">
              Category Distribution
            </h3>
            <p className="text-xs text-slate-500">Percentage split of your ledger.</p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto pr-1" id="category-distribution-list">
            {categoryBreakdown.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <p className="text-sm font-medium">No category breakdown available</p>
                <p className="text-xs text-slate-400 mt-0.5">Please add transactions of various classes.</p>
              </div>
            ) : (
              categoryBreakdown.map((item, idx) => {
                const colorMap = getCatColor(item.category);
                return (
                  <motion.div
                    key={item.category}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2 text-slate-700">
                        <span className={`inline-block h-2 w-2 rounded-full ${colorMap.dot}`} />
                        <span>{item.category}</span>
                      </div>
                      <div className="text-slate-500 text-right font-mono flex items-center gap-1.5">
                        <span>{formatCurrency(item.amount)}</span>
                        <span className="text-[10px] text-slate-400 bg-slate-50 px-1 rounded-sm border border-slate-100">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="h-2 w-full rounded-full bg-slate-50 border border-slate-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`h-full rounded-full ${colorMap.fill}`}
                      />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Active Limit Health Check Progress */}
          {monthlyLimit > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4" id="budget-progress-bar-block">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-500">Threshold Utilized:</span>
                <span className={`font-mono font-bold ${isOverlimit ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
                  {budgetDepletionPercentage}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverlimit ? 'bg-red-500 animate-pulse' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${budgetDepletionPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
