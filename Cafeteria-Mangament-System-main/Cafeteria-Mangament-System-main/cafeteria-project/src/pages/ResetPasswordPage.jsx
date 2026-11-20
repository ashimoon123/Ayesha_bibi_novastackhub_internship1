import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';
  const role = searchParams.get('role') || 'student';

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token || !email) {
      setVerifying(false);
      setTokenValid(false);
      setTokenError('Missing password reset token or email address in link.');
      return;
    }

    const checkToken = async () => {
      try {
        const res = await axios.post('/api/auth/verify-reset-token', {
          token,
          email,
          role,
        });
        if (res.data.valid) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setTokenError(res.data.message || 'Invalid or expired link.');
        }
      } catch (err) {
        setTokenValid(false);
        setTokenError(err.response?.data?.message || 'Password reset link has expired or is invalid.');
      } finally {
        setVerifying(false);
      }
    };

    checkToken();
  }, [token, email, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/auth/reset-password', {
        token,
        email,
        role,
        newPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getLoginPath = () => {
    if (role === 'admin') return '/admin/login';
    if (role === 'cafeteria') return '/cafeteria/login';
    return '/student/login';
  };

  return (
    <div className="min-h-screen bg-[#121222] flex items-center justify-center p-4 font-['Inter']">
      <div className="bg-[#1E1E2F] border border-[#594139]/30 rounded-2xl p-6 sm:p-10 max-w-md w-full shadow-2xl space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#FF6B35]/20 text-[#FF6B35] flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl">lock_reset</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#E3E0F8] font-['Manrope']">
            Set New Password
          </h1>
          <p className="text-xs text-[#e1bfb5]/70 mt-1">
            Choose a strong, secure password for your account.
          </p>
        </div>

        {verifying ? (
          <div className="py-8 flex flex-col items-center justify-center gap-3 text-sm text-[#e1bfb5]">
            <span className="material-symbols-outlined animate-spin text-3xl text-[#FFB59D]">refresh</span>
            Verifying reset link...
          </div>
        ) : !tokenValid ? (
          <div className="text-center space-y-4 py-4">
            <div className="p-4 rounded-xl bg-[#93000a]/20 border border-[#93000a]/40 text-sm text-[#ffb4ab]">
              {tokenError || 'This reset link is invalid or has expired.'}
            </div>
            <p className="text-xs text-[#e1bfb5]/70">
              For security, password reset links are single-use and expire after 1 hour.
            </p>
            <Link
              to={getLoginPath()}
              className="inline-block w-full py-3 rounded-xl bg-[#28283a] text-[#E3E0F8] font-bold text-sm hover:bg-[#38374a] transition-colors"
            >
              Back to Login
            </Link>
          </div>
        ) : success ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 rounded-full bg-[#28A745]/20 text-[#28A745] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>
            <h2 className="text-xl font-bold text-[#E3E0F8]">Password Reset Successful!</h2>
            <p className="text-sm text-[#e1bfb5]">
              Your password has been securely updated. You can now log in with your new credentials.
            </p>
            <button
              type="button"
              onClick={() => navigate(getLoginPath())}
              className="w-full py-3 rounded-xl bg-[#FF6B35] text-[#5f1900] font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Proceed to Login →
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-[#93000a]/20 border border-[#93000a]/40 text-xs font-semibold text-[#ffb4ab]">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#e1bfb5] mb-2">
                New Password
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-sm text-[#e1bfb5]/50">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  disabled={submitting}
                  className="w-full bg-[#121222] border border-[#594139]/40 rounded-xl py-3 pl-10 pr-11 text-sm text-[#E3E0F8] focus:border-[#FF6B35] focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-[#e1bfb5]/50 hover:text-[#E3E0F8]"
                >
                  <span className="material-symbols-outlined text-sm">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#e1bfb5] mb-2">
                Confirm New Password
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-sm text-[#e1bfb5]/50">
                  lock_clock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  disabled={submitting}
                  className="w-full bg-[#121222] border border-[#594139]/40 rounded-xl py-3 pl-10 pr-4 text-sm text-[#E3E0F8] focus:border-[#FF6B35] focus:outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#FF6B35] text-[#5f1900] font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mt-4"
            >
              {submitting ? (
                <span className="material-symbols-outlined animate-spin text-lg">refresh</span>
              ) : (
                <>
                  <span>Update Password</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
