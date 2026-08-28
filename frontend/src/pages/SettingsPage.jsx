import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/Toast';
import {
  CURRENCY_OPTIONS,
  PAYMENT_METHODS,
  formatDate,
} from '../utils/formatters';
import api from '../services/api';
import {
  Settings as SettingsIcon,
  User,
  Mail,
  Lock,
  DollarSign,
  Briefcase,
  MapPin,
  Moon,
  Sun,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  Calendar,
  CreditCard,
} from 'lucide-react';

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    occupation: user?.occupation || '',
    city: user?.city || '',
    monthlyIncome: user?.monthlyIncome || '',
    currency: user?.currency || 'INR',
    defaultPaymentMethod: user?.preferences?.defaultPaymentMethod || 'UPI',
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Delete Account State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        age: user.age || '',
        gender: user.gender || '',
        occupation: user.occupation || '',
        city: user.city || '',
        monthlyIncome: user.monthlyIncome || '',
        currency: user.currency || 'INR',
        defaultPaymentMethod: user.preferences?.defaultPaymentMethod || 'UPI',
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const res = await api.put('/users/profile', {
        name: profileData.name,
        age: profileData.age ? Number(profileData.age) : undefined,
        gender: profileData.gender,
        occupation: profileData.occupation,
        city: profileData.city,
        monthlyIncome: profileData.monthlyIncome
          ? Number(profileData.monthlyIncome)
          : 0,
        currency: profileData.currency,
        preferences: {
          defaultPaymentMethod: profileData.defaultPaymentMethod,
        },
      });

      if (res.data.success) {
        updateUser(res.data.user);
        toast.success('Profile information saved successfully');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Please enter both current and new password');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (res.data.success) {
        toast.success('Password changed successfully');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmNewPassword: '',
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Please enter your password to confirm account deletion');
      return;
    }

    setIsDeletingAccount(true);
    try {
      const res = await api.delete('/users/account', {
        data: { password: deletePassword },
      });

      if (res.data.success) {
        toast.info('Your account has been deleted');
        logout();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete account. Incorrect password.'
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <SettingsIcon className="w-7 h-7 text-brand-400" />
          Account Settings & Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage your personal details, currency preferences, theme, and account security.
        </p>
      </div>

      {/* Account Info Pill */}
      <Card className="p-4 bg-slate-950/60 border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.slice(0, 2).toUpperCase() || 'SW'}
          </div>
          <div>
            <span className="font-bold text-slate-100 block text-sm">
              {user?.name}
            </span>
            <span className="text-slate-400">{user?.email}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <div>
            <span className="text-[10px] uppercase tracking-wider block">
              Member Since
            </span>
            <span className="font-semibold text-slate-200">
              {formatDate(user?.createdAt)}
            </span>
          </div>
        </div>
      </Card>

      {/* ================= 1. PERSONAL INFORMATION ================= */}
      <Card className="space-y-4">
        <CardHeader
          title="Personal Information"
          subtitle="Update your basic demographic and income data"
          icon={User}
        />

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              value={profileData.name}
              onChange={handleProfileChange}
              icon={User}
              required
            />
            <div className="w-full space-y-1.5 text-left">
              <label className="block text-xs font-semibold text-slate-300 tracking-wide uppercase">
                Email Address (Account ID)
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="block w-full rounded-xl bg-slate-950 border border-slate-800 text-slate-400 text-sm py-2.5 px-3.5 cursor-not-allowed opacity-75"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Age"
              name="age"
              type="number"
              value={profileData.age}
              onChange={handleProfileChange}
            />

            <Select
              label="Gender"
              name="gender"
              value={profileData.gender}
              onChange={handleProfileChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="Other">Other</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Occupation"
              name="occupation"
              value={profileData.occupation}
              onChange={handleProfileChange}
              icon={Briefcase}
            />
            <Input
              label="City"
              name="city"
              value={profileData.city}
              onChange={handleProfileChange}
              icon={MapPin}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Monthly Income"
              name="monthlyIncome"
              type="number"
              value={profileData.monthlyIncome}
              onChange={handleProfileChange}
              icon={DollarSign}
            />

            <Select
              label="Default Currency"
              name="currency"
              value={profileData.currency}
              onChange={handleProfileChange}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isUpdatingProfile}
              className="font-bold"
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* ================= 2. PREFERENCES (THEME & DEFAULTS) ================= */}
      <Card className="space-y-4">
        <CardHeader
          title="App Preferences"
          subtitle="Customize interface theme and default payment methods"
          icon={Moon}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Theme Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Interface Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-800 border-brand-500 text-brand-400 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Obsidian</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  theme === 'light'
                    ? 'bg-slate-800 border-brand-500 text-brand-400 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          {/* Default Payment Method */}
          <Select
            label="Default Payment Method"
            name="defaultPaymentMethod"
            value={profileData.defaultPaymentMethod}
            onChange={handleProfileChange}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* ================= 3. SECURITY: CHANGE PASSWORD ================= */}
      <Card className="space-y-4">
        <CardHeader
          title="Account Security"
          subtitle="Update your password to keep your financial records secure"
          icon={Lock}
        />

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            placeholder="Enter current password"
            value={passwordData.currentPassword}
            onChange={(e) =>
              setPasswordData((p) => ({
                ...p,
                currentPassword: e.target.value,
              }))
            }
            icon={Lock}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              placeholder="At least 8 characters"
              value={passwordData.newPassword}
              onChange={(e) =>
                setPasswordData((p) => ({
                  ...p,
                  newPassword: e.target.value,
                }))
              }
              icon={Lock}
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Re-enter new password"
              value={passwordData.confirmNewPassword}
              onChange={(e) =>
                setPasswordData((p) => ({
                  ...p,
                  confirmNewPassword: e.target.value,
                }))
              }
              icon={Lock}
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isUpdatingPassword}
              className="font-bold"
            >
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* ================= 4. DANGER ZONE: DELETE ACCOUNT ================= */}
      <Card className="border-rose-500/30 bg-gradient-to-br from-slate-900 to-rose-950/20 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-rose-300 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              Danger Zone — Delete Account
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed">
              Permanently purge your account, profile, all recorded transactions,
              budgets, and savings goals. This action is irreversible.
            </p>
          </div>

          <Button
            variant="danger"
            size="md"
            onClick={() => setIsDeleteDialogOpen(true)}
            icon={Trash2}
          >
            Delete Account
          </Button>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletePassword('');
        }}
        onConfirm={handleDeleteAccount}
        title="Delete SpendWise Account"
        message="Please enter your password below to confirm permanent deletion of all your financial data."
        confirmText="Confirm Permanent Delete"
        isLoading={isDeletingAccount}
      >
        <div className="mt-3">
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Enter your account password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            required
          />
        </div>
      </ConfirmDialog>
    </div>
  );
};
