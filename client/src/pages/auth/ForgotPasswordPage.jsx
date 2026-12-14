import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, KeyRound, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { Input } from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api, { getErrorMessage } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devResetHint, setDevResetHint] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase(),
      });
      if (data?.resetToken) {
        setDevResetHint(data.resetToken);
        setToken(data.resetToken);
      }
      toast.success('Reset instructions generated.');
      setStep('reset');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to process password reset request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', {
        token: token.trim(),
        password: newPassword,
      });
      toast.success('Password updated successfully!');
      setStep('done');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid or expired reset token.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={step === 'done' ? 'Password updated' : 'Reset your password'}
      subtitle={
        step === 'request'
          ? 'Enter your email address to receive a password reset token.'
          : step === 'reset'
          ? 'Enter your reset token and choose a new password.'
          : 'You can now sign in with your new password.'
      }
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A] hover:text-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestReset} noValidate className="space-y-4">
          <Input
            id="forgot-email"
            label="Email address"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Send reset instructions
          </Button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleResetPassword} noValidate className="space-y-4">
          {devResetHint && (
            <div className="rounded-lg border border-emerald-200 bg-[#F0FDF4] p-3 text-xs text-emerald-900">
              <p className="font-semibold">Development Reset Token</p>
              <p className="mt-0.5 break-all font-mono text-[11px]">{devResetHint}</p>
            </div>
          )}

          <Input
            id="reset-token"
            label="Reset token"
            icon={KeyRound}
            placeholder="Paste reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />

          <Input
            id="reset-new-password"
            label="New password"
            type="password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <Input
            id="reset-confirm-password"
            label="Confirm new password"
            type="password"
            icon={Lock}
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Reset password
          </Button>
        </form>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#16A34A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm text-[#64748B]">
            Your password has been securely updated. Continue to sign in to your FinTrack dashboard.
          </p>
          <Link to="/login" className="mt-6 w-full">
            <Button className="w-full" size="lg">
              Go to Sign in
            </Button>
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
