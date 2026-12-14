import { useState } from 'react';
import { User, Lock, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { CURRENCIES } from '../constants/finance';
import { getInitials } from '../utils/formatters';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currency: user?.currency || 'INR',
    occupation: user?.occupation || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }
    if (!profileForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
      next.email = 'Enter a valid email address.';
    }
    setProfileErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/profile', {
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
        currency: profileForm.currency,
        occupation: profileForm.occupation.trim(),
      });
      if (data?.user) {
        updateUser(data.user);
      }
      toast.success('Profile and preferences saved.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!passwordForm.currentPassword) {
      next.currentPassword = 'Current password is required.';
    }
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      next.newPassword = 'New password must be at least 6 characters.';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setPasswordErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingPassword(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSeedSample = async () => {
    setSeeding(true);
    try {
      await api.post('/seed/sample');
      toast.success('Sample financial records added to your account.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load sample data.'));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* User Summary Banner */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#DCFCE7] text-lg font-bold text-[#15803D]">
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">{user?.name}</h2>
              <p className="text-sm text-[#64748B]">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="h-4 w-4 text-[#DC2626]" />
            Logout
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Personal Info & Currency */}
        <Card>
          <CardHeader>
            <CardTitle subtitle="Update your name, email, and display currency">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-[#16A34A]" />
                Personal Information
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSave} noValidate className="space-y-4">
              <Input
                id="settings-name"
                label="Full Name"
                value={profileForm.name}
                error={profileErrors.name}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
              <Input
                id="settings-email"
                label="Email Address"
                type="email"
                value={profileForm.email}
                error={profileErrors.email}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                }
                required
              />
              <Input
                id="settings-occupation"
                label="Occupation / Role"
                placeholder="e.g., Product Designer"
                value={profileForm.occupation}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, occupation: e.target.value }))
                }
              />
              <Select
                id="settings-currency"
                label="Currency Preference"
                value={profileForm.currency}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, currency: e.target.value }))
                }
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </Select>
              <Button type="submit" loading={savingProfile} className="w-full sm:w-auto">
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle subtitle="Keep your FinTrack account secure">
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#16A34A]" />
                Change Password
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSave} noValidate className="space-y-4">
              <Input
                id="current-password"
                label="Current Password"
                type="password"
                value={passwordForm.currentPassword}
                error={passwordErrors.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                required
              />
              <Input
                id="new-password"
                label="New Password"
                type="password"
                placeholder="At least 6 characters"
                value={passwordForm.newPassword}
                error={passwordErrors.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                required
              />
              <Input
                id="confirm-new-password"
                label="Confirm New Password"
                type="password"
                value={passwordForm.confirmPassword}
                error={passwordErrors.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                required
              />
              <Button type="submit" loading={savingPassword} className="w-full sm:w-auto">
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Demo Data Helper */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">Sample Financial Data</h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Populate realistic sample income, expenses, budgets, and goals into your database to
                explore reports and charts.
              </p>
            </div>
          </div>
          <Button variant="outline" loading={seeding} onClick={handleSeedSample}>
            Populate Sample Data
          </Button>
        </div>
      </Card>
    </div>
  );
}
