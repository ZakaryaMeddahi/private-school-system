'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import ErrorMessage from '@/components/ErrorMessage';
import IconField from '@/components/auth/signin/IconField';
import OtpInput from '@/components/auth/signin/OtpInput';
import SignInShowcase from '@/components/auth/signin/SignInShowcase';

// API endpoints for the forgot password flow. Each step has its own endpoint.
const API = `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/auth`;
const ENDPOINTS = {
  requestCode: `${API}/forgot-password`, // body: { email }
  verifyCode: `${API}/verify-otp`, // body: { email, otp } -> data.resetToken?
  resetPassword: `${API}/reset-password`, // body: { email, otp, resetToken, password }
};

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

type Step = 'email' | 'otp' | 'reset';

const STEPS: { id: Step; label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'otp', label: 'Verify' },
  { id: 'reset', label: 'New password' },
];

// TEST MODE: the server endpoints aren't built yet, so requests are faked.
// The code that "works" is MOCK_OTP; any other code shows an error.
// Set USE_MOCK_API to false to call the real API above.
const USE_MOCK_API = true;
const MOCK_OTP = '123456';

const mockPost = async (url: string, body: Record<string, unknown>) => {
  await new Promise((r) => setTimeout(r, 800));
  if (url === ENDPOINTS.verifyCode && body.otp !== MOCK_OTP) {
    throw new Error('Invalid or expired code');
  }
  return {};
};

const post = async (url: string, body: Record<string, unknown>) => {
  if (USE_MOCK_API) return mockPost(url, body);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message;
    throw new Error(message || 'Something went wrong. Please try again.');
  }
  return json.data ?? {};
};

const Stepper = ({ current }: { current: Step }) => {
  const currentIndex = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={step.id} className="flex flex-1 items-center gap-2">
            <span
              aria-current={active ? 'step' : undefined}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                done
                  ? 'bg-[#4338CA] text-white'
                  : active
                    ? 'bg-[#EEF2FF] text-[#4338CA] ring-2 ring-[#4338CA]'
                    : 'bg-[#F1F5F9] text-[#94A3B8]'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span
              className={`hidden text-xs font-medium sm:inline ${
                active || done ? 'text-[#111827]' : 'text-[#94A3B8]'
              }`}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 && (
              <span
                className={`h-px flex-1 transition-colors ${
                  done ? 'bg-[#4338CA]' : 'bg-[#E2E8F0]'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

const PrimaryButton = ({
  loading,
  loadingText,
  children,
  disabled,
}: {
  loading: boolean;
  loadingText: string;
  children: React.ReactNode;
  disabled?: boolean;
}) => (
  <Button
    type="submit"
    disabled={loading || disabled}
    className="group mt-1 h-11 w-full gap-2 rounded-xl bg-[#4338CA] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(67,56,202,0.7)] transition-all hover:-translate-y-px hover:bg-[#3730A3] hover:shadow-[0_14px_28px_-10px_rgba(67,56,202,0.75)] active:translate-y-0"
  >
    {loading ? (
      <>
        <Loader2 className="h-4 w-4 animate-spin" />
        {loadingText}
      </>
    ) : (
      <>
        {children}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </>
    )}
  </Button>
);

const BackButton = ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
  <Button
    type="button"
    variant="outline"
    onClick={onClick}
    disabled={disabled}
    className="mt-1 h-11 gap-1.5 rounded-xl border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#4338CA]"
  >
    <ArrowLeft className="h-4 w-4" />
    Back
  </Button>
);

const ForgotPasswordPage = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState<string | undefined>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const goTo = (next: Step) => {
    setError('');
    setStep(next);
  };

  const run = async (action: () => Promise<void>) => {
    setError('');
    setLoading(true);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  // Step 1 — send the code to the email.
  const requestCode = () =>
    run(async () => {
      await post(ENDPOINTS.requestCode, { email });
      setOtp('');
      setCooldown(RESEND_SECONDS);
      goTo('otp');
    });

  // Step 2 — check the code. Wrong code: stay here and show the error.
  const verifyCode = () =>
    run(async () => {
      try {
        const data = await post(ENDPOINTS.verifyCode, { email, otp });
        setResetToken(data.resetToken);
        goTo('reset');
      } catch (e) {
        setOtp('');
        throw e;
      }
    });

  // Step 3 — set the new password, then back to the login page.
  const resetPassword = () =>
    run(async () => {
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }
      await post(ENDPOINTS.resetPassword, {
        email,
        otp,
        resetToken,
        password,
      });
      router.push('/login');
    });

  const header = {
    email: {
      icon: Mail,
      title: 'Forgot your password?',
      subtitle: "Enter your email and we'll send you a verification code.",
    },
    otp: {
      icon: ShieldCheck,
      title: 'Check your email',
      subtitle: `We sent a ${OTP_LENGTH}-digit code to`,
    },
    reset: {
      icon: KeyRound,
      title: 'Set a new password',
      subtitle: 'Choose a strong password you haven’t used before.',
    },
  }[step];
  const HeaderIcon = header.icon;

  return (
    <div className="mx-auto grid min-h-[calc(100vh-3.5rem)] w-full max-w-7xl grid-cols-1 gap-6 p-3 sm:min-h-[calc(100vh-4rem)] sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form column */}
      <section className="relative flex flex-col items-center px-3 py-6 sm:px-8">
        <div className="flex w-full max-w-[420px] flex-1 flex-col">
          <Link
            href="/login"
            className="mb-6 inline-flex w-fit items-center gap-1.5 rounded text-sm font-medium text-[#64748B] transition-colors hover:text-[#4338CA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>

          <Stepper current={step} />

          {/* key={step} re-runs the entrance animation on each step */}
          <div
            key={step}
            className="animate-in fade-in slide-in-from-right-3 mt-12 flex flex-1 flex-col duration-300 ease-out"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E0E7FF] bg-[#EEF2FF] text-[#4338CA]">
                <HeaderIcon className="h-5 w-5" />
              </span>
              <h1 className="text-[22px] leading-tight font-semibold tracking-tight text-[#111827] sm:text-[26px]">
                {header.title}
              </h1>
            </div>
            <p className="mt-3 text-center text-sm text-[#64748B] sm:text-[15px]">
              {header.subtitle}
              {step === 'otp' && (
                <>
                  {' '}
                  <span className="font-semibold text-[#111827]">{email}</span>
                </>
              )}
            </p>

            {step === 'email' && (
              <form
                className="mt-8 flex flex-1 flex-col gap-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  requestCode();
                }}
              >
                <div className="mb-auto flex flex-col gap-4 pb-6">
                  <IconField
                    label="Email address"
                    type="email"
                    icon={Mail}
                    placeholder="you@school.com"
                    autoComplete="email"
                    onchange={(e) => setEmail(e.target.value)}
                  />
                  {error && <ErrorMessage errorMessage={error} />}
                </div>
                <PrimaryButton loading={loading} loadingText="Sending code...">
                  Send code
                </PrimaryButton>
              </form>
            )}

            {step === 'otp' && (
              <form
                className="mt-8 flex flex-1 flex-col gap-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyCode();
                }}
              >
                <div className="mt-[5vh] mb-auto flex flex-col gap-4 pb-6">
                  <OtpInput
                    value={otp}
                    onChange={(v) => {
                      setOtp(v);
                      if (error) setError('');
                    }}
                    length={OTP_LENGTH}
                    disabled={loading}
                    invalid={!!error}
                  />
                  {error && <ErrorMessage errorMessage={error} />}
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-3">
                  <BackButton onClick={() => goTo('email')} disabled={loading} />
                  <PrimaryButton
                    loading={loading}
                    loadingText="Verifying..."
                    disabled={otp.length < OTP_LENGTH}
                  >
                    Verify code
                  </PrimaryButton>
                </div>

                <div className="flex items-center justify-center gap-1 text-sm">
                  <span className="text-[#64748B]">Didn&#39;t get it?</span>
                  {cooldown > 0 ? (
                    <span className="text-[#94A3B8]">
                      Resend code in {cooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={requestCode}
                      disabled={loading}
                      className="rounded font-semibold text-[#4338CA] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4338CA] disabled:opacity-60"
                    >
                      Resend code
                    </button>
                  )}
                </div>
              </form>
            )}

            {step === 'reset' && (
              <form
                className="mt-8 flex flex-1 flex-col gap-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  resetPassword();
                }}
              >
                <div className="mt-[5vh] mb-auto flex flex-col gap-4 pb-6">
                  <IconField
                    label="New password"
                    type="password"
                    icon={LockKeyhole}
                    placeholder="Create a new password"
                    autoComplete="new-password"
                    onchange={(e) => setPassword(e.target.value)}
                  />
                  <IconField
                    label="Confirm new password"
                    type="password"
                    icon={ShieldCheck}
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                    onchange={(e) => setConfirmPassword(e.target.value)}
                  />
                  {error && <ErrorMessage errorMessage={error} />}
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-3">
                  <BackButton onClick={() => goTo('otp')} disabled={loading} />
                  <PrimaryButton loading={loading} loadingText="Saving...">
                    Reset password
                  </PrimaryButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Showcase column */}
      <section className="animate-in fade-in slide-in-from-right-4 duration-700 ease-out">
        <SignInShowcase
          badge="Account recovery"
          title="Locked out?"
          highlight="We've got you."
          description="Verify it's you with a one-time code and you'll be back in your classroom in a minute."
        />
      </section>
    </div>
  );
};

export default ForgotPasswordPage;
