'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useContext, useState } from 'react';
import { LoginContext } from '@/app/providers/LoginProvider';
import { useRouter } from 'next/navigation';
import ErrorMessage from '@/components/ErrorMessage';
import SocialLoginButton from '@/components/auth/SocialLoginButton';
import IconField from '@/components/auth/signin/IconField';
import SignInShowcase from '@/components/auth/signin/SignInShowcase';
import NexaLogo from '@/components/auth/NexaLogo';
import { ArrowRight, Loader2, LockKeyhole, Mail, Sparkles } from 'lucide-react';

const LoginPage = () => {
  const { email, setEmail, password, setPassword } = useContext(LoginContext);
  const [checkbox, setCheckbox] = useState(false);
  const router = useRouter();
  const [emailErrorMessage, setEmailErrorMessage] = useState('');
  const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckbox = () => {
    setCheckbox(!checkbox);
  };

  const handleSubmit = async (e) => {
    try {
      setIsSubmitting(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      const { data } = await response.json();

      console.log(data);

      // if (checkbox) {
      //   localStorage.setItem('token', data.access_token);
      // }

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('userId', data.id);
      localStorage.setItem('role', data.role);

      if (data.role === 'student') {
        console.log('this user is student');
        router.push('/student_dashboard');
      }

      if (data.role === 'teacher') {
        console.log('this user is teacher');
        router.push('/teacher_dashboard');
      }

      if (data.role === 'admin') {
        console.log('this user is admin');
        router.push('/admin');
      }
    } catch (error) {
      setIsSubmitting(false);
      console.error(error);
      error.message
        .toLowerCase()
        .split(',')
        .forEach((message) => {
          if (message.includes('email')) setEmailErrorMessage(message);
          else if (message.includes('password'))
            setPasswordErrorMessage(message);
          else setErrorMessage(message);
        });
      // setErrorMessage(error.message);
    }

    console.log(email, password);
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-3.5rem)] w-full max-w-7xl grid-cols-1 gap-6 p-3 sm:min-h-[calc(100vh-4rem)] sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form column */}
      <section className="relative flex items-center justify-center px-3 py-6 sm:px-8">
        <div className="animate-in fade-in slide-in-from-bottom-3 w-full max-w-[420px] duration-500 ease-out">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E0E7FF] bg-[#EEF2FF] px-3 py-1 text-xs font-medium text-[#4338CA]">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome back to <NexaLogo alt="" className="text-xs" />
          </span>

          <h1 className="mt-4 text-[26px] leading-tight font-semibold tracking-tight text-[#111827] sm:text-[30px]">
            Sign in to your account
          </h1>
          <p className="mt-2 text-sm text-[#64748B] sm:text-[15px]">
            Pick up right where you left off.
          </p>

          <form
            className="mt-6 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(e);
            }}
          >
            <div>
              <IconField
                label="Email address"
                type="email"
                icon={Mail}
                placeholder="you@school.com"
                autoComplete="email"
                onchange={(e) => setEmail(e.target.value)}
              />
              {emailErrorMessage && (
                <div className="mt-1.5">
                  <ErrorMessage errorMessage={emailErrorMessage} />
                </div>
              )}
            </div>

            <div>
              <IconField
                label="Password"
                type="password"
                icon={LockKeyhole}
                placeholder="Enter your password"
                autoComplete="current-password"
                onchange={(e) => setPassword(e.target.value)}
              />
              {passwordErrorMessage && (
                <div className="mt-1.5">
                  <ErrorMessage errorMessage={passwordErrorMessage} />
                </div>
              )}
              <div className="mt-2 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="rounded text-[13px] font-medium text-[#4338CA] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {errorMessage && <ErrorMessage errorMessage={errorMessage} />}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="group mt-1 h-11 w-full gap-2 rounded-xl bg-[#4338CA] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(67,56,202,0.7)] transition-all hover:-translate-y-px hover:bg-[#3730A3] hover:shadow-[0_14px_28px_-10px_rgba(67,56,202,0.75)] active:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs font-medium tracking-wide text-[#94A3B8]">
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            OR CONTINUE WITH
            <div className="h-px flex-1 bg-[#E2E8F0]" />
          </div>

          <SocialLoginButton />

          <p className="mt-6 text-center text-sm text-[#64748B]">
            New to NEXA?{' '}
            <Link
              href="/signup"
              className="font-semibold text-[#4338CA] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>

      {/* Showcase column */}
      <section className="animate-in fade-in slide-in-from-right-4 duration-700 ease-out">
        <SignInShowcase />
      </section>
    </div>
  );
};

export default LoginPage;
