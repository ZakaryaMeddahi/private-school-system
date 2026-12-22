'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useContext } from 'react';
import { LoginContext } from '@/app/providers/LoginProvider';
import { useRouter } from 'next/navigation';
import ErrorMessage from '@/components/ErrorMessage';
import SocialLoginButton from '@/components/auth/SocialLoginButton';
import IconField from '@/components/auth/signin/IconField';
import SignInShowcase from '@/components/auth/signin/SignInShowcase';
import NexaLogo from '@/components/auth/NexaLogo';
import {
  ArrowRight,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';

const SignUpPage = () => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    confirmPassword,
    setConfirmPassword,
  } = useContext(LoginContext);
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [emailErrorMessage, setEmailErrorMessage] = useState('');
  const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
  const [firstNameErrorMessage, setFirstNameErrorMessage] = useState('');
  const [lastNameErrorMessage, setLastNameErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    try {
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      setIsSubmitting(true);

      console.log(firstName);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/api/v1/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            firstName,
            lastName,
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

      router.push('/login');

      //   console.log(email, password, confirmPassword);
    } catch (error) {
      setIsSubmitting(false);
      console.error(error.message.split(','));
      error.message
        .toLowerCase()
        .split(',')
        .forEach((message) => {
          if (message.includes('email')) setEmailErrorMessage(message);
          else if (message.includes('password'))
            setPasswordErrorMessage(message);
          else if (message.includes('firstname'))
            setFirstNameErrorMessage(message);
          else if (message.includes('lastname'))
            setLastNameErrorMessage(message);
          else setErrorMessage(message);
        });
      // setErrorMessage(error.message);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-3.5rem)] w-full max-w-7xl grid-cols-1 gap-6 p-3 sm:min-h-[calc(100vh-4rem)] sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form column */}
      <section className="relative flex items-center justify-center px-3 py-6 sm:px-8">
        <div className="animate-in fade-in slide-in-from-bottom-3 w-full max-w-[460px] duration-500 ease-out">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E0E7FF] bg-[#EEF2FF] px-3 py-1 text-xs font-medium text-[#4338CA]">
            <Sparkles className="h-3.5 w-3.5" />
            Join <NexaLogo alt="" className="text-xs" /> today
          </span>

          <h1 className="mt-4 text-[26px] leading-tight font-semibold tracking-tight text-[#111827] sm:text-[30px]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#64748B] sm:text-[15px]">
            Start your learning journey in a few seconds.
          </p>

          <form
            className="mt-6 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(e);
            }}
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 [&>div]:min-w-0">
              <div>
                <IconField
                  label="First name"
                  type="text"
                  icon={UserRound}
                  placeholder="First name"
                  autoComplete="given-name"
                  onchange={(e) => setFirstName(e.target.value)}
                />
                {firstNameErrorMessage && (
                  <div className="mt-1.5"><ErrorMessage errorMessage={firstNameErrorMessage} /></div>
                )}
              </div>
              <div>
                <IconField
                  label="Last name"
                  type="text"
                  icon={UserRound}
                  placeholder="Last name"
                  autoComplete="family-name"
                  onchange={(e) => setLastName(e.target.value)}
                />
                {lastNameErrorMessage && (
                  <div className="mt-1.5"><ErrorMessage errorMessage={lastNameErrorMessage} /></div>
                )}
              </div>
            </div>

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
                <div className="mt-1.5"><ErrorMessage errorMessage={emailErrorMessage} /></div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 [&>div]:min-w-0">
              <div>
                <IconField
                  label="Password"
                  type="password"
                  icon={LockKeyhole}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  onchange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <IconField
                  label="Confirm password"
                  type="password"
                  icon={ShieldCheck}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  onchange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            {passwordErrorMessage && (
              <div className="mt-1.5"><ErrorMessage errorMessage={passwordErrorMessage} /></div>
            )}

            {errorMessage && <ErrorMessage errorMessage={errorMessage} />}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="group mt-1 h-11 w-full gap-2 rounded-xl bg-[#4338CA] text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(67,56,202,0.7)] transition-all hover:-translate-y-px hover:bg-[#3730A3] hover:shadow-[0_14px_28px_-10px_rgba(67,56,202,0.75)] active:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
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
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-[#4338CA] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>

      {/* Showcase column */}
      <section className="animate-in fade-in slide-in-from-right-4 duration-700 ease-out">
        <SignInShowcase
          badge="Built for schools"
          title="Your classroom,"
          highlight="wherever you are."
          description="Create your account to access courses, lessons, resources, chat and live classes."
        />
      </section>
    </div>
  );
};

export default SignUpPage;
