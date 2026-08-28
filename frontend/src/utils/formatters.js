// Multi-currency symbols map
export const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'C$',
  AUD: 'A$',
  JPY: '¥',
  AED: 'AED ',
  SGD: 'S$',
};

export const CURRENCY_OPTIONS = [
  { code: 'INR', label: 'INR - Indian Rupee (₹)', symbol: '₹' },
  { code: 'USD', label: 'USD - US Dollar ($)', symbol: '$' },
  { code: 'EUR', label: 'EUR - Euro (€)', symbol: '€' },
  { code: 'GBP', label: 'GBP - British Pound (£)', symbol: '£' },
  { code: 'CAD', label: 'CAD - Canadian Dollar (C$)', symbol: 'C$' },
  { code: 'AUD', label: 'AUD - Australian Dollar (A$)', symbol: 'A$' },
  { code: 'JPY', label: 'JPY - Japanese Yen (¥)', symbol: '¥' },
  { code: 'AED', label: 'AED - UAE Dirham (AED)', symbol: 'AED ' },
  { code: 'SGD', label: 'SGD - Singapore Dollar (S$)', symbol: 'S$' },
];

/**
 * Format currency amount with symbol
 */
export const formatCurrency = (amount, currency = 'INR') => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return `${CURRENCY_SYMBOLS[currency] || '₹'}0`;
  }
  const symbol = CURRENCY_SYMBOLS[currency] || CURRENCY_SYMBOLS.INR;
  const formattedNum = Number(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  return `${symbol}${formattedNum}`;
};

/**
 * Format date string
 */
export const formatDate = (dateString, format = 'medium') => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  if (format === 'short') {
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });
  }

  if (format === 'monthYear') {
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    });
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Categories Configuration
 */
export const EXPENSE_CATEGORIES = [
  { label: 'Food', value: 'Food', color: '#f59e0b', icon: 'Utensils' },
  { label: 'Transport', value: 'Transport', color: '#3b82f6', icon: 'Car' },
  { label: 'Shopping', value: 'Shopping', color: '#ec4899', icon: 'ShoppingBag' },
  { label: 'Entertainment', value: 'Entertainment', color: '#8b5cf6', icon: 'Film' },
  { label: 'Bills', value: 'Bills', color: '#ef4444', icon: 'Receipt' },
  { label: 'Education', value: 'Education', color: '#06b6d4', icon: 'GraduationCap' },
  { label: 'Healthcare', value: 'Healthcare', color: '#10b981', icon: 'HeartPulse' },
  { label: 'Rent', value: 'Rent', color: '#6366f1', icon: 'Home' },
  { label: 'Travel', value: 'Travel', color: '#14b8a6', icon: 'Plane' },
  { label: 'Other', value: 'Other', color: '#64748b', icon: 'MoreHorizontal' },
];

export const INCOME_CATEGORIES = [
  { label: 'Salary', value: 'Salary', color: '#10b981', icon: 'Briefcase' },
  { label: 'Freelance', value: 'Freelance', color: '#3b82f6', icon: 'Laptop' },
  { label: 'Business', value: 'Business', color: '#8b5cf6', icon: 'TrendingUp' },
  { label: 'Investment', value: 'Investment', color: '#f59e0b', icon: 'Coins' },
  { label: 'Gift', value: 'Gift', color: '#ec4899', icon: 'Gift' },
  { label: 'Other', value: 'Other', color: '#64748b', icon: 'MoreHorizontal' },
];

export const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Other',
];

export const getCategoryColor = (categoryName, type = 'expense') => {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const found = list.find((c) => c.value.toLowerCase() === (categoryName || '').toLowerCase());
  return found ? found.color : '#64748b';
};
