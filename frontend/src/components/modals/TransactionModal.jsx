import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../utils/formatters';
import { ArrowDownLeft, ArrowUpRight, Calendar, DollarSign, Tag, CreditCard } from 'lucide-react';
import clsx from 'clsx';

export const TransactionModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isLoading = false,
}) => {
  const isEdit = !!initialData?._id;

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type || 'expense');
      setAmount(initialData.amount?.toString() || '');
      setCategory(initialData.category || (initialData.type === 'income' ? 'Salary' : 'Food'));
      setDescription(initialData.description || '');
      setDate(
        initialData.date
          ? new Date(initialData.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setPaymentMethod(initialData.paymentMethod || 'UPI');
    } else {
      setType('expense');
      setAmount('');
      setCategory('Food');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('UPI');
    }
    setError('');
  }, [initialData, isOpen]);

  // When type toggles, reset default category
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType === 'expense') {
      setCategory('Food');
    } else {
      setCategory('Salary');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }
    if (!category) {
      setError('Please select a category');
      return;
    }

    const payload = {
      type,
      amount: Number(amount),
      category,
      description: description.trim(),
      date: new Date(date).toISOString(),
      paymentMethod,
    };

    if (isEdit) {
      payload._id = initialData._id;
    }

    await onSubmit(payload);
  };

  const categoriesList = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Transaction' : 'Add New Transaction'}
      subtitle={isEdit ? 'Update transaction details' : 'Record an income or expense'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/60 border border-slate-800">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={clsx(
              'flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all',
              type === 'expense'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <ArrowDownLeft className="w-4 h-4 text-rose-400" />
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={clsx(
              'flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all',
              type === 'income'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            Income
          </button>
        </div>

        {/* Amount Input */}
        <Input
          label="Amount"
          type="number"
          step="any"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          icon={DollarSign}
          required
        />

        {/* Category Select */}
        <Select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          {categoriesList.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </Select>

        {/* Description Input */}
        <Input
          label="Description / Note"
          placeholder="e.g. Weekly grocery run at supermarket"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          icon={Tag}
        />

        {/* Date & Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            icon={Calendar}
            required
          />
          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </Select>
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-medium">⚠️ {error}</p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {isEdit ? 'Save Changes' : 'Add Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
