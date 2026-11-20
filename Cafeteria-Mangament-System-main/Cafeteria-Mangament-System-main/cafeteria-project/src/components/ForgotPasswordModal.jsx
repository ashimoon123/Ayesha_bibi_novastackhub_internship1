import { useState } from 'react';
import axios from 'axios';

export default function ForgotPasswordModal({ isOpen, onClose, role = 'student' }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');

    try {
      await axios.post('/api/auth/forgot-password', {
        email: email.trim(),
        role,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setError('');
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in font-['Inter']">
      <div className="bg-[#1E1E2F] border border-[#594139]/40 w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-2xl relative space-y-6">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 text-[#e1bfb5]/50 hover:text-[#E3E0F8] transition-colors"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>

        {submitted ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 rounded-full bg-[#59d5fb]/20 text-[#59d5fb] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">mail</span>
            </div>
            <h3 className="text-xl font-bold text-[#E3E0F8] font-['Manrope']">Check Your Inbox</h3>
            <p className="text-sm text-[#e1bfb5] leading-relaxed">
              If an account is associated with <strong className="text-[#FFB59D]">{email}</strong>, you will receive an email with instructions to reset your password.
            </p>
            <p className="text-xs text-[#e1bfb5]/60">
              The reset link will remain valid for 1 hour. Be sure to check your spam or junk folder if you don't see it within a few minutes.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-xl bg-[#FF6B35] text-[#5f1900] font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 text-[#FF6B35] flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-2xl">lock_reset</span>
              </div>
              <h3 className="text-2xl font-bold text-[#E3E0F8] font-['Manrope']">Reset Password</h3>
              <p className="text-xs text-[#e1bfb5] mt-1">
                Enter your registered {role} email address and we'll send you a link to reset your password.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-[#93000a]/20 border border-[#93000a]/40 text-xs font-semibold text-[#ffb4ab]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#e1bfb5] mb-2">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-sm text-[#e1bfb5]/50">
                    email
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@comsats.edu.pk"
                    disabled={loading}
                    className="w-full bg-[#121222] border border-[#594139]/40 rounded-xl py-3 pl-10 pr-4 text-sm text-[#E3E0F8] focus:border-[#FF6B35] focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-xl bg-[#28283a] text-[#e1bfb5] font-bold text-sm hover:bg-[#38374a] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-[#FF6B35] text-[#5f1900] font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span className="material-symbols-outlined animate-spin text-lg">refresh</span>
                  ) : (
                    <>
                      <span>Send Link</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
