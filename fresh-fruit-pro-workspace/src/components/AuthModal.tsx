import React, { useEffect, useState } from 'react';
import { KeyRound, Mail, Phone, Shield, X } from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import {
  clearRecaptchaVerifier,
  loginWithEmail as firebaseLoginWithEmail,
  loginWithGoogle,
  registerWithEmail,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../services/authService.js';

export const AuthModal: React.FC = () => {
  const {
    isAuthOpen,
    setIsAuthOpen,
    applyFirebaseSession,
    showToast,
  } = useFreshFruit();

  const [mode, setMode] = useState<'otp' | 'email'>('otp');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [phone, setPhone] = useState('+91 98204 51230');
  const [name, setName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [email, setEmail] = useState('aarav.sharma@example.com');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthOpen) {
      clearRecaptchaVerifier();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAuthOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthOpen, setIsAuthOpen]);

  if (!isAuthOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length < 7) {
      setError('Enter a valid mobile number including country code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const confirmation = await sendPhoneOtp(phone, 'recaptcha-container');
      setConfirmationResult(confirmation);
      setOtpSent(true);
      showToast('SMS OTP sent to your mobile number');
    } catch (err: any) {
      setError(err?.message || 'Unable to send SMS OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      setError('Enter the 6-digit OTP code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { user, profile } = await verifyPhoneOtp(
        confirmationResult,
        otpCode,
        name,
      );
      applyFirebaseSession({
        uid: user.uid,
        name: profile?.name || name || 'FreshFruit Member',
        email: profile?.email || '',
        phone: profile?.phoneNumber || phone,
        authMethod: 'otp',
        role: 'customer',
      });
      setOtpSent(false);
      setOtpCode('');
      showToast('Signed in via Mobile OTP');
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = isRegisterMode
        ? await registerWithEmail(name, email, password)
        : await firebaseLoginWithEmail(email, password);
      applyFirebaseSession({
        uid: result.user.uid,
        name:
          result.profile?.name ||
          name ||
          (role === 'admin' ? 'Orchard Manager' : 'FreshFruit Customer'),
        email: result.user.email || email,
        phone: result.profile?.phoneNumber || '',
        authMethod: 'email',
        role,
      });
      showToast(
        isRegisterMode
          ? 'Account created — check inbox to verify email'
          : role === 'admin'
            ? 'Signed in as Store Admin'
            : 'Signed in via Email',
      );
    } catch (err: any) {
      setError(err?.message || 'Email authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const { user, profile } = await loginWithGoogle();
      applyFirebaseSession({
        uid: user.uid,
        name: profile?.name || user.displayName || 'FreshFruit Customer',
        email: profile?.email || user.email || '',
        phone: profile?.phoneNumber || '',
        authMethod: 'email',
        role: 'customer',
      });
      showToast('Signed in with Google');
    } catch (err: any) {
      setError(err?.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={() => setIsAuthOpen(false)}
    >
      <div
        className="w-full max-w-md bg-[#fbf9f8] rounded-3xl p-6 sm:p-8 md3-elevation-2 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div id="recaptcha-container" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="auth-modal-title"
              className="text-2xl font-bold text-[#1b1c1c] font-display"
            >
              Sign in to FreshFruit
            </h2>
            <p className="text-sm text-[#3f4a3c] mt-1">
              Choose Mobile OTP, Email, or Google Sign-In to manage orders and
              addresses.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthOpen(false)}
            aria-label="Close sign in dialog"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Control */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#f0eded]">
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setError('');
            }}
            className={`min-h-[40px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              mode === 'otp'
                ? 'bg-[#006e1c] text-white'
                : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Mobile OTP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('email');
              setError('');
            }}
            className={`min-h-[40px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              mode === 'email'
                ? 'bg-[#006e1c] text-white'
                : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Email</span>
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-xs font-medium">
            {error}
          </div>
        )}

        {mode === 'otp' ? (
          <form
            onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Full Name (optional)
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-phone"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Mobile Number
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98204 51230"
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            {otpSent && (
              <div className="space-y-2">
                <div className="rounded-2xl bg-[#94f990]/40 text-[#002204] px-4 py-2.5 text-xs">
                  SMS verification code sent to <strong>{phone}</strong>.
                </div>
                <label
                  htmlFor="auth-otp"
                  className="block text-xs font-semibold text-[#3f4a3c]"
                >
                  6-Digit OTP
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-base font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {loading
                ? 'Please wait...'
                : otpSent
                  ? 'Verify OTP & Sign In'
                  : 'Send 6-Digit OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            {isRegisterMode && (
              <div>
                <label
                  htmlFor="auth-reg-name"
                  className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="auth-reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6f7a6b] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full min-h-[44px] pl-11 pr-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#3f4a3c] mb-1.5">
                Account Role
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`min-h-[40px] px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                      role === r
                        ? 'bg-[#006e1c] text-white'
                        : 'bg-[#f0eded] text-[#1b1c1c]'
                    }`}
                  >
                    {r === 'admin' && <Shield className="w-3.5 h-3.5" />}
                    <span className="capitalize">{r}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {loading
                ? 'Please wait...'
                : isRegisterMode
                  ? 'Create Account with Email'
                  : 'Sign In with Email'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRegisterMode((v) => !v);
                setError('');
              }}
              className="w-full text-xs font-semibold text-[#006e1c] hover:underline"
            >
              {isRegisterMode
                ? 'Already have an account? Sign In'
                : 'New to FreshFruit? Create an account'}
            </button>
          </form>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full min-h-[44px] px-6 py-2.5 rounded-full border border-[#becab9] bg-white hover:bg-[#f0eded] text-[#1b1c1c] text-sm font-semibold transition-colors"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
};
