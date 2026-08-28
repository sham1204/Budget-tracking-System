import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Target, DollarSign, Calendar, FileText } from 'lucide-react';

const GOAL_CATEGORIES = [
  'General',
  'Gadgets',
  'Travel',
  'Emergency',
  'Vehicle',
  'Real Estate',
  'Education',
  'Investment',
];

export const GoalModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isLoading = false,
}) => {
  const isEdit = !!initialData?._id;

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('General');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setTargetAmount(initialData.targetAmount?.toString() || '');
      setCurrentAmount(initialData.currentAmount?.toString() || '0');
      setTargetDate(
        initialData.targetDate
          ? new Date(initialData.targetDate).toISOString().split('T')[0]
          : ''
      );
      setCategory(initialData.category || 'General');
      setNotes(initialData.notes || '');
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      // Default target date 6 months from now
      const defaultDate = new Date();
      defaultDate.setMonth(defaultDate.getMonth() + 6);
      setTargetDate(defaultDate.toISOString().split('T')[0]);
      setCategory('General');
      setNotes('');
    }
    setError('');
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a goal title');
      return;
    }
    if (!targetAmount || Number(targetAmount) <= 0) {
      setError('Please provide a valid target amount');
      return;
    }
    if (!targetDate) {
      setError('Please specify a target completion date');
      return;
    }

    const payload = {
      title: title.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount) || 0,
      targetDate: new Date(targetDate).toISOString(),
      category,
      notes: notes.trim(),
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
      title={isEdit ? 'Edit Savings Goal' : 'Create New Savings Goal'}
      subtitle="Track your milestones with automated required monthly savings math"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Goal Title"
          placeholder="e.g. New Laptop, Emergency Fund"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          icon={Target}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Target Amount"
            type="number"
            placeholder="e.g. 60000"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            icon={DollarSign}
            required
          />
          <Input
            label="Current Savings"
            type="number"
            placeholder="0"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            icon={DollarSign}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Target Date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            icon={Calendar}
            required
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {GOAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        <Input
          label="Notes (Optional)"
          placeholder="e.g. Dedicated monthly SIP allocation"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          icon={FileText}
        />

        {error && (
          <p className="text-xs text-rose-400 font-medium">⚠️ {error}</p>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {isEdit ? 'Save Changes' : 'Create Goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
