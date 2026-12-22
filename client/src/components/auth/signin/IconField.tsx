'use client';

import { useId, useState, type ComponentType } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Label } from '@/components/ui/label';

const IconField = ({
  label,
  type,
  placeholder,
  icon: Icon,
  onchange,
  autoComplete,
  trailingLabel,
}: {
  label: string;
  type: string;
  placeholder: string;
  icon: ComponentType<{ className?: string }>;
  onchange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  trailingLabel?: React.ReactNode;
}) => {
  const id = useId();
  const isPassword = type === 'password';
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-[13px] font-medium text-[#111827]">
          {label}
        </Label>
        {trailingLabel}
      </div>

      <div className="group relative flex h-11 items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition-all duration-200 hover:border-[#CBD5E1] focus-within:border-[#4338CA] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(67,56,202,0.10)]">
        <Icon className="pointer-events-none ml-3.5 h-[18px] w-[18px] shrink-0 text-[#94A3B8] transition-colors group-focus-within:text-[#4338CA]" />
        <input
          id={id}
          required
          type={isPassword && visible ? 'text' : type}
          placeholder={placeholder}
          onChange={onchange}
          autoComplete={autoComplete}
          className="h-full w-full min-w-0 bg-transparent px-3 text-sm text-[#111827] outline-none placeholder:text-[#94A3B8]"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#EEF2FF] hover:text-[#4338CA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4338CA]"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
};

export default IconField;
