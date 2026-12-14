import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
  Building2,
  Ticket,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthWorkflowVisual } from '../modules/auth/AuthWorkflowVisual';

export type AuthViewMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthPageProps {
  initialMode?: AuthViewMode;
  initialInviteToken?: string;
  onModeChange?: (mode: AuthViewMode) => void;
  onContinueToWorkspace?: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function evaluatePasswordStrength(value: string): {
  score: number;
  label: string;
  barClass: string;
} {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (!value) {
    return { score: 0, label: 'Minimum 8 characters', barClass: 'bg-[#8B91A8]/30' };
  }
  if (score <= 1) {
    return { score: 1, label: 'Weak — add uppercase, numbers, or symbols', barClass: 'bg-rose-500' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair — add numbers or symbols', barClass: 'bg-amber-500' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good password strength', barClass: 'bg-[#2563EB]' };
  }
  return { score: 4, label: 'Strong password', barClass: 'bg-emerald-500' };
}

export function AuthPage({
  initialMode = 'login',
  initialInviteToken = '',
  onModeChange,
  onContinueToWorkspace,
}: AuthPageProps) {
  const {
    isAuthConfigured,
    isRecoveryMode,
    rememberMe: savedRememberMe,
    signIn,
    signUp,
    resendConfirmation,
    requestPasswordReset,
    updatePassword,
    clearRecoveryMode,
  } = useAuth();

  const [mode, setMode] = useState<AuthViewMode>(
    isRecoveryMode ? 'reset-password' : initialMode
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [inviteToken, setInviteToken] = useState(initialInviteToken);
  const [rememberMe, setRememberMe] = useState<boolean>(savedRememberMe);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isRecoveryMode) {
      setMode('reset-password');
    } else {
      setMode(initialMode);
    }
  }, [initialMode, isRecoveryMode]);

  useEffect(() => {
    if (initialInviteToken) {
      setInviteToken(initialInviteToken);
    }
  }, [initialInviteToken]);

  const switchMode = (nextMode: AuthViewMode) => {
    if (mode === 'reset-password' && nextMode !== 'reset-password') {
      clearRecoveryMode();
    }
    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    setCanResendConfirmation(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    onModeChange?.(nextMode);
  };

  const validateEmailField = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return 'Please enter your email address.';
    if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.';
    return null;
  };

  const handleSignInSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailErr = validateEmailField(email);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    setCanResendConfirmation(false);
    try {
      await signIn(email, password, rememberMe);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      setErrorMessage(msg);
      if (msg.toLowerCase().includes('confirm')) {
        setCanResendConfirmation(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setCanResendConfirmation(false);

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    const emailErr = validateEmailField(email);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const outcome = await signUp({
        fullName,
        workspaceName,
        inviteToken,
        email,
        password,
      });
      setSuccessMessage(outcome.message);
      if (outcome.needsEmailConfirmation) {
        setPassword('');
        setConfirmPassword('');
        setCanResendConfirmation(true);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to create your account right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    const emailErr = validateEmailField(email);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }
    setIsResending(true);
    setErrorMessage(null);
    try {
      await resendConfirmation(email);
      setSuccessMessage('Confirmation email resent. Please check your inbox.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to resend confirmation email.'
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleForgotPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailErr = validateEmailField(email);
    if (emailErr) {
      setErrorMessage(emailErr);
      return;
    }

    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSuccessMessage(
        'If an account exists for that email, a Supabase password reset link has been sent.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to send reset instructions.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePassword(password);
      setPassword('');
      setConfirmPassword('');
      setSuccessMessage('Password updated cleanly. You can now sign in.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to update password right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#101C35] lg:flex-row">
      {/* Left Brand & Workflow Showcase */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101C35] via-[#172C5C] to-[#3B2F8F] px-10 py-10 text-white lg:flex lg:w-[52%] xl:px-16 xl:py-12">
        {/* Atmospheric Brand Accents */}
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#2563EB]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-[#7C6CF2]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-1/4 top-1/3 h-56 w-56 rounded-full bg-[#22C7D6]/10 blur-3xl"
          aria-hidden="true"
        />

        {/* Brand Wordmark */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C6CF2] text-lg font-bold text-white shadow-lg shadow-[#2563EB]/30">
            N
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white">
                NexFlow
              </span>
              <span className="h-2 w-2 rounded-full bg-[#22C7D6]" />
            </div>
            <p className="text-xs font-medium text-white/75">
              Next-Generation Business Flow.
            </p>
          </div>
        </div>

        {/* Hero Copy & Connected Workflow Graphic */}
        <div className="relative z-10 my-auto max-w-xl space-y-7 py-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#C4B5FD] backdrop-blur-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-[#22C7D6]" />
              Enterprise Workspace Intelligence
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-[2.65rem]">
              Your Business.{' '}
              <span className="bg-gradient-to-r from-[#22C7D6] via-[#93C5FD] to-[#C4B5FD] bg-clip-text text-transparent">
                One Connected Flow.
              </span>
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-white/75 xl:text-base">
              Run CRM, sales pipelines, projects, tasks, financial operations,
              proactive health alerts, and your grounded AI Copilot inside one
              calm, unified platform.
            </p>
          </div>

          <AuthWorkflowVisual />
        </div>

        {/* Footer Trust Note */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/60">
          <span>Supabase Auth &amp; Role-Based Access Control</span>
          <span>NexFlow Platform</span>
        </div>
      </section>

      {/* Right Authentication Card Panel */}
      <section className="relative flex flex-1 flex-col justify-center bg-gradient-to-b from-[#101C35] via-[#1B2C59] to-[#282468] px-4 py-8 sm:px-8 lg:bg-[#F5F7FB] lg:bg-none lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile / Tablet Compact Branding */}
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C6CF2] text-base font-bold text-white shadow-md">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white">
                  NexFlow
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C7D6]" />
              </div>
              <p className="text-xs text-white/75">
                Next-Generation Business Flow.
              </p>
            </div>
          </div>

          {/* Elevated White Card */}
          <div className="nf-animate-fade-in rounded-2xl border border-[#8B91A8]/20 bg-white p-7 shadow-xl shadow-[#101C35]/10 transition-all duration-200 sm:p-9">
            {/* Pending Environment / Backend Auth Dependency Banner */}
            {!isAuthConfigured && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-[#2563EB]/25 bg-[#2563EB]/5 p-3.5 text-xs text-[#101C35]"
              >
                <div className="flex items-start gap-2.5">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-[#101C35]">
                      Supabase Auth setup pending
                    </p>
                    <p className="leading-relaxed text-[#4B5563]">
                      Configure <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
                      and <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
                      in <code className="font-mono">frontend/.env</code> plus the
                      backend <code className="font-mono">/api/auth/*</code> &amp;{' '}
                      <code className="font-mono">0009</code> migration to activate
                      live authentication.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error & Success Feedback */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{successMessage}</span>
              </div>
            )}

            {canResendConfirmation && isAuthConfigured && (
              <div className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-[#2563EB]/20 bg-[#2563EB]/5 px-3.5 py-2.5 text-xs">
                <span className="text-[#4B5563]">
                  Need a fresh verification email?
                </span>
                <button
                  type="button"
                  onClick={() => void handleResendConfirmation()}
                  disabled={isResending}
                  className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] disabled:opacity-60"
                >
                  {isResending ? 'Sending...' : 'Resend link'}
                </button>
              </div>
            )}

            {/* SIGN IN FORM */}
            {mode === 'login' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-[#101C35]">
                    Welcome back
                  </h2>
                  <p className="mt-1.5 text-sm text-[#8B91A8]">
                    Sign in to access your NexFlow workspace.
                  </p>
                </div>

                <form onSubmit={handleSignInSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        aria-invalid={Boolean(errorMessage && !email.trim())}
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-11 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#8B91A8] transition-colors hover:bg-[#F5F7FB] hover:text-[#101C35] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4B5563]">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-[#8B91A8]/40 text-[#2563EB] focus:ring-[#2563EB]/30"
                      />
                      Remember me
                    </label>

                    <button
                      type="button"
                      onClick={() => switchMode('forgot-password')}
                      className="text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus:outline-none focus:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isAuthConfigured}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-[#8B91A8]/15 pt-5 text-center text-xs text-[#8B91A8]">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus:outline-none focus:underline"
                  >
                    Create an account
                  </button>
                </div>
              </div>
            )}

            {/* SIGN UP FORM */}
            {mode === 'signup' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-[#101C35]">
                    Create your account
                  </h2>
                  <p className="mt-1.5 text-sm text-[#8B91A8]">
                    Start organizing your business operations in NexFlow.
                  </p>
                </div>

                <form onSubmit={handleSignUpSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <UserIcon
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-workspace"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Company / Workspace name{' '}
                      <span className="font-normal text-[#8B91A8]">(optional)</span>
                    </label>
                    <div className="relative">
                      <Building2
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-workspace"
                        type="text"
                        autoComplete="organization"
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        placeholder="Acme Labs"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Work email
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-11 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#8B91A8] transition-colors hover:bg-[#F5F7FB] hover:text-[#101C35] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {(() => {
                      const strength = evaluatePasswordStrength(password);
                      return (
                        <div className="mt-2 space-y-1">
                          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                            {[1, 2, 3, 4].map((step) => (
                              <span
                                key={step}
                                className={`h-1 rounded-full transition-colors ${
                                  strength.score >= step
                                    ? strength.barClass
                                    : 'bg-[#8B91A8]/20'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-[11px] text-[#8B91A8]">{strength.label}</p>
                        </div>
                      );
                    })()}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-11 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? 'Hide confirm password'
                            : 'Show confirm password'
                        }
                        aria-pressed={showConfirmPassword}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#8B91A8] transition-colors hover:bg-[#F5F7FB] hover:text-[#101C35] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {inviteToken && (
                    <div>
                      <label
                        htmlFor="signup-invite-token"
                        className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                      >
                        Workspace invitation token
                      </label>
                      <div className="relative">
                        <Ticket
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C6CF2]"
                          aria-hidden="true"
                        />
                        <input
                          id="signup-invite-token"
                          type="text"
                          value={inviteToken}
                          onChange={(e) => setInviteToken(e.target.value)}
                          className="w-full rounded-xl border border-[#7C6CF2]/30 bg-[#7C6CF2]/5 py-2.5 pl-10 pr-3.5 font-mono text-xs text-[#101C35] focus:border-[#7C6CF2] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || !isAuthConfigured}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-[#8B91A8]/15 pt-5 text-center text-xs text-[#8B91A8]">
                  Already have a NexFlow account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus:outline-none focus:underline"
                  >
                    Sign in
                  </button>
                </div>
              </div>
            )}

            {/* FORGOT PASSWORD FORM */}
            {mode === 'forgot-password' && (
              <div>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#8B91A8] transition-colors hover:text-[#101C35]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to Sign In
                </button>

                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-[#101C35]">
                    Reset your password
                  </h2>
                  <p className="mt-1.5 text-sm text-[#8B91A8]">
                    Enter your email address and we&apos;ll send a recovery link.
                  </p>
                </div>

                <form
                  onSubmit={handleForgotPasswordSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isAuthConfigured}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending reset link...
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        Send Reset Link
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* RESET PASSWORD FORM */}
            {mode === 'reset-password' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight text-[#101C35]">
                    Set a new password
                  </h2>
                  <p className="mt-1.5 text-sm text-[#8B91A8]">
                    Choose a strong password for your NexFlow account.
                  </p>
                </div>

                <form
                  onSubmit={handleResetPasswordSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="reset-password"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      New password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="reset-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-11 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#8B91A8] transition-colors hover:bg-[#F5F7FB] hover:text-[#101C35] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reset-confirm-password"
                      className="mb-1.5 block text-xs font-semibold text-[#101C35]"
                    >
                      Confirm new password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B91A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="reset-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full rounded-xl border border-[#8B91A8]/30 bg-[#F5F7FB]/60 py-2.5 pl-10 pr-11 text-sm text-[#101C35] placeholder:text-[#8B91A8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? 'Hide confirm password'
                            : 'Show confirm password'
                        }
                        aria-pressed={showConfirmPassword}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#8B91A8] transition-colors hover:bg-[#F5F7FB] hover:text-[#101C35] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isAuthConfigured}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Updating password...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-[#8B91A8]/15 pt-5 text-center text-xs text-[#8B91A8]">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus:outline-none focus:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            )}

            {/* Non-blocking escape hatch ONLY when auth is not yet configured */}
            {!isAuthConfigured && onContinueToWorkspace && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={onContinueToWorkspace}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B91A8] transition-colors hover:text-[#101C35]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Return to NexFlow Workspace
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
