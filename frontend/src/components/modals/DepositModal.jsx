import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../utils/formatters';
import { PlusCircle, DollarSign } from 'lucide-react';

export const DepositModal = ({
  isOpen,
  onClose,
  onDeposit,
  goal = null,
  currency = 'INR',
  isLoading = false,
}) => {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  if (!goal) return null;

  const handleQuickAdd = (value) => {
    setAmount(value.toString());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a positive deposit amount');
      return;
    }
    await onDeposit(goal._id, Number(amount));
    setAmount('');
    setError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Savings — ${goal.title}`}
      subtitle="Deposit money toward this goal"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs sm:text-sm">
          <div>
            <span className="text-slate-400 block">Current Savings:</span>
            <span className="font-bold text-slate-100">
              {formatCurrency(goal.currentAmount, currency)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 block">Target:</span>
            <span className="font-bold text-brand-400">
              {formatCurrency(goal.targetAmount, currency)}
            </span>
          </div>
        </div>

        <Input
          label="Deposit Amount"
          type="number"
          step="any"
          placeholder="e.g. 5000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          icon={DollarSign}
          required
        />

        {/* Quick Amount Buttons */}
        <div>
          <span className="text-xs text-slate-400 block mb-1.5 font-medium">
            Quick Add:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[1000, 5000, 10000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAdd(val)}
                className="py-1.5 px-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-xs font-semibold text-slate-200 transition-colors"
              >
                +{formatCurrency(val, currency)}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-medium">⚠️ {error}</p>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            icon={PlusCircle}
          >
            Deposit Money
          </Button>
        </div>
      </form>
    </Modal>
  );
};
