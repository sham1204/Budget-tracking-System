import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { EXPENSE_CATEGORIES } from '../../utils/formatters';
import { DollarSign, Calendar } from 'lucide-react';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const BudgetModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  selectedMonth,
  selectedYear,
  isLoading = false,
}) => {
  const isEdit = !!initialData?._id;

  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(selectedMonth || new Date().getMonth() + 1);
  const [year, setYear] = useState(selectedYear || new Date().getFullYear());
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category || 'Food');
      setAmount(initialData.amount?.toString() || '');
      setMonth(initialData.month || selectedMonth || new Date().getMonth() + 1);
      setYear(initialData.year || selectedYear || new Date().getFullYear());
    } else {
      setCategory('Food');
      setAmount('');
      setMonth(selectedMonth || new Date().getMonth() + 1);
      setYear(selectedYear || new Date().getFullYear());
    }
    setError('');
  }, [initialData, selectedMonth, selectedYear, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid budget amount');
      return;
    }
    if (!category) {
      setError('Please select a category');
      return;
    }

    const payload = {
      category,
      amount: Number(amount),
      month: Number(month),
      year: Number(year),
    };

    if (isEdit) {
      payload._id = initialData._id;
    }

    await onSubmit(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Budget' : 'Set Category Budget'}
      subtitle="Define monthly spending limits with automatic alerts"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category Select */}
        <Select
          label="Expense Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={isEdit} // Disallow changing category when editing existing budget
          required
        >
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </Select>

        {/* Budget Amount */}
        <Input
          label="Monthly Limit Amount"
          type="number"
          step="any"
          placeholder="e.g. 6000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          icon={DollarSign}
          required
        />

        {/* Month & Year */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            disabled={isEdit}
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>

          <Input
            label="Year"
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            icon={Calendar}
            disabled={isEdit}
            required
          />
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-medium">⚠️ {error}</p>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {isEdit ? 'Update Budget' : 'Save Budget'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
