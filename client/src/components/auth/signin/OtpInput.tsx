'use client';

import { Fragment, useRef, useState } from 'react';

const OtpInput = ({
  value,
  onChange,
  length = 6,
  disabled = false,
  invalid = false,
}: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
}) => {
  // Refs for each input field to manage focus
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [focused, setFocused] = useState<number | null>(null);
  // Create an array of digits based on the current value and the specified length
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');
  // Calculate the size of the group for visual separation (e.g., 3-3 for a 6-digit code)
  const groupSize = Math.ceil(length / 2);

  const focus = (i: number) =>
    refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setDigit = (i: number, digit: string) => {
    const next = digits.slice();
    next[i] = digit;
    onChange(next.join('').slice(0, length));
  };

  return (
    <div
      className="flex items-center justify-center gap-2"
      role="group"
      aria-label="Verification code"
    >
      {digits.map((d, i) => (
        <Fragment key={i}>
          {i === groupSize && (
            <span aria-hidden="true" className="mx-1 h-0.5 w-3 rounded-full bg-[#CBD5E1]" />
          )}
          <div className="relative">
            <input
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              disabled={disabled}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`Digit ${i + 1}`}
              onFocus={(e) => {
                e.target.select();
                setFocused(i);
              }}
              onBlur={() => setFocused((f) => (f === i ? null : f))}
              onChange={(e) => {
                const digit = e.target.value.replace(/\D/g, '').slice(-1);
                setDigit(i, digit);
                if (digit) focus(i + 1);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !digits[i]) {
                  e.preventDefault();
                  setDigit(i - 1, '');
                  focus(i - 1);
                } else if (e.key === 'ArrowLeft') focus(i - 1);
                else if (e.key === 'ArrowRight') focus(i + 1);
              }}
              onPaste={(e) => {
                const pasted = e.clipboardData
                  .getData('text')
                  .replace(/\D/g, '')
                  .slice(0, length);
                if (!pasted) return;
                e.preventDefault();
                onChange(pasted);
                focus(pasted.length);
              }}
              className={`peer h-12 w-10 rounded-xl border-[1.5px] text-center text-transparent caret-transparent transition-all duration-200 outline-none selection:bg-transparent focus:-translate-y-0.5 disabled:opacity-60 sm:h-14 sm:w-12 ${
                invalid
                  ? 'border-[#DC2626]/70 bg-[#FEF2F2] focus:shadow-[0_0_0_4px_rgba(220,38,38,0.12)]'
                  : d
                    ? 'border-[#4338CA]/40 bg-[#EEF2FF] focus:border-[#4338CA] focus:shadow-[0_0_0_4px_rgba(67,56,202,0.12)]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] focus:border-[#4338CA] focus:bg-white focus:shadow-[0_0_0_4px_rgba(67,56,202,0.12)]'
              }`}
            />

            {/* Visible digit / caret (pointer-events-none so clicks reach the input) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-200 peer-focus:-translate-y-0.5"
            >
              {d ? (
                <span
                  key={d}
                  className={`animate-in zoom-in-50 fade-in text-xl font-semibold duration-150 sm:text-2xl ${
                    invalid ? 'text-[#DC2626]' : 'text-[#4338CA]'
                  }`}
                >
                  {d}
                </span>
              ) : (
                focused === i && (
                  <span className="h-5 w-0.5 animate-pulse rounded-full bg-[#4338CA]" />
                )
              )}
            </span>
          </div>
        </Fragment>
      ))}
    </div>
  );
};

export default OtpInput;
