import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TransactionModal } from '../components/modals/TransactionModal';
import { TableSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import {
  formatCurrency,
  formatDate,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/formatters';
import api from '../services/api';
import {
  Receipt,
  PlusCircle,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const TransactionsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || 'INR';

  // Transactions State
  const [transactions, setTransactions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [category, setCategory] = useState('All');
  const [paymentMethod, setPaymentMethod] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [order, setOrder] = useState('desc');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm State
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 20,
        sortBy,
        order,
      };

      if (search.trim()) params.search = search.trim();
      if (type !== 'All') params.type = type.toLowerCase();
      if (category !== 'All') params.category = category;
      if (paymentMethod !== 'All') params.paymentMethod = paymentMethod;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/transactions', { params });
      if (res.data.success) {
        setTransactions(res.data.transactions);
        setTotalCount(res.data.totalCount);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, type, category, paymentMethod, startDate, endDate, sortBy, order, toast]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Handle Add/Edit Transaction Submit
  const handleModalSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (payload._id) {
        // Edit
        const res = await api.put(`/transactions/${payload._id}`, payload);
        if (res.data.success) {
          toast.success('Transaction updated successfully');
          setIsModalOpen(false);
          setEditingTransaction(null);
          fetchTransactions();
        }
      } else {
        // Create
        const res = await api.post('/transactions', payload);
        if (res.data.success) {
          toast.success('Transaction added successfully');
          setIsModalOpen(false);
          fetchTransactions();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaction submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/transactions/${deleteTargetId}`);
      if (res.data.success) {
        toast.success('Transaction deleted');
        setDeleteTargetId(null);
        fetchTransactions();
      }
    } catch (err) {
      toast.error('Failed to delete transaction');
    } finally {
      setIsDeleting(false);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.info('No transactions to export');
      return;
    }

    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method'];
    const rows = transactions.map((t) => [
      new Date(t.date).toISOString().split('T')[0],
      t.type.toUpperCase(),
      `"${t.category}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      t.paymentMethod,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `SpendWise_Transactions_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Transactions exported to CSV!');
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearch('');
    setType('All');
    setCategory('All');
    setPaymentMethod('All');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setOrder('desc');
    setCurrentPage(1);
  };

  const allCategories = [
    'All',
    ...EXPENSE_CATEGORIES.map((c) => c.value),
    ...INCOME_CATEGORIES.map((c) => c.value),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Receipt className="w-7 h-7 text-brand-400" />
            Financial Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track, search, filter, and analyze all your income and expense records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={handleExportCSV}
            icon={Download}
            disabled={transactions.length === 0}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
            icon={PlusCircle}
            className="shadow-glow-brand font-bold"
          >
            Add Transaction
          </Button>
        </div>
      </div>

      {/* ================= FILTERS & SEARCH BAR ================= */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search description or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 pl-10 pr-3.5 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter */}
          <Select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Types (Income & Expense)</option>
            <option value="expense">Expenses Only</option>
            <option value="income">Income Only</option>
          </Select>

          {/* Category Filter */}
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Categories</option>
            <optgroup label="Expenses">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Income">
              {INCOME_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          </Select>

          {/* Payment Method */}
          <Select
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Payment Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </Select>
        </div>

        {/* Date Filter & Sorting */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              Date Range:
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-brand-500"
            />
            <span className="text-slate-500">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Sort by:</span>
              <select
                value={`${sortBy}-${order}`}
                onChange={(e) => {
                  const [sb, ord] = e.target.value.split('-');
                  setSortBy(sb);
                  setOrder(ord);
                }}
                className="rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-brand-500 cursor-pointer"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Amount (High to Low)</option>
                <option value="amount-asc">Amount (Low to High)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-slate-400 hover:text-brand-400 underline transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </Card>

      {/* ================= TRANSACTIONS TABLE / LIST ================= */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={8} />
          </div>
        ) : transactions.length > 0 ? (
          <div>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-950/70 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Transaction</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Payment Method</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {transactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr
                        key={tx._id}
                        className="hover:bg-slate-800/30 transition-colors group"
                      >
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <div
                              className={`p-2 rounded-xl border shrink-0 ${
                                isIncome
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              }`}
                            >
                              {isIncome ? (
                                <ArrowUpRight className="w-4 h-4" />
                              ) : (
                                <ArrowDownLeft className="w-4 h-4" />
                              )}
                            </div>
                            <span className="font-bold text-slate-100 max-w-xs truncate">
                              {tx.description || tx.category}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="neutral" size="xs">
                            {tx.category}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">
                          {formatDate(tx.date)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {tx.paymentMethod}
                        </td>
                        <td className="py-3.5 px-4 text-right font-extrabold">
                          <span
                            className={
                              isIncome ? 'text-emerald-400' : 'text-rose-400'
                            }
                          >
                            {isIncome ? '+' : '-'}
                            {formatCurrency(tx.amount, currency)}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTransaction(tx);
                                setIsModalOpen(true);
                              }}
                              title="Edit"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(tx._id)}
                              title="Delete"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-slate-800/80 p-3 space-y-3">
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx._id}
                    className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-2 rounded-lg border shrink-0 ${
                            isIncome
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <span className="font-bold text-xs text-slate-100 truncate">
                          {tx.description || tx.category}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          isIncome ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral" size="xs">
                          {tx.category}
                        </Badge>
                        <span>{tx.paymentMethod}</span>
                      </div>
                      <span>{formatDate(tx.date)}</span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTransaction(tx);
                          setIsModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium hover:text-brand-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(tx._id)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-xs font-medium hover:bg-rose-500/20"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Showing {transactions.length} of {totalCount} transactions
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    icon={ChevronLeft}
                  >
                    Prev
                  </Button>
                  <span className="font-semibold text-slate-200 px-2">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    icon={ChevronRight}
                    iconPosition="right"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8">
            <EmptyState
              title="No transactions found"
              description={
                search || type !== 'All' || category !== 'All'
                  ? 'No records match your selected filter criteria. Try resetting filters.'
                  : 'Start tracking your finances by adding your first transaction.'
              }
              actionText={
                search || type !== 'All' || category !== 'All'
                  ? 'Reset Filters'
                  : 'Add Transaction'
              }
              onAction={
                search || type !== 'All' || category !== 'All'
                  ? handleResetFilters
                  : () => {
                      setEditingTransaction(null);
                      setIsModalOpen(true);
                    }
              }
            />
          </div>
        )}
      </Card>

      {/* Modals */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={handleModalSubmit}
        initialData={editingTransaction}
        isLoading={isSubmitting}
      />

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Transaction"
        message="Are you sure you want to permanently delete this financial record?"
        confirmText="Delete Transaction"
        isLoading={isDeleting}
      />
    </div>
  );
};
