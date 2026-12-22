import { BookOpen, MessagesSquare, Video } from 'lucide-react';
import NexaLogo from '../NexaLogo';

const GlassCard = ({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`absolute flex items-center gap-3 rounded-2xl border border-white/25 bg-white/15 px-4 py-3 text-white shadow-[0_10px_30px_-10px_rgba(30,27,75,0.45)] backdrop-blur-md ${className}`}
  >
    {children}
  </div>
);

const SignInShowcase = ({
  badge = 'Your digital campus',
  title = 'Learn, teach and connect —',
  highlight = 'all in one place.',
  description = 'Courses, lessons, resources, chat and live classes for teachers and students.',
}: {
  badge?: string;
  title?: string;
  highlight?: string;
  description?: string;
}) => {
  return (
    <div
      aria-hidden="true"
      className="relative hidden h-full min-h-[480px] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#312E81] via-[#4338CA] to-[#6366F1] lg:flex lg:flex-col"
    >
      {/* Dot grid + glows */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          maskImage:
            'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
      <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#F59E0B]/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#818CF8]/40 blur-3xl" />

      {/* Big outlined wordmark */}
      <NexaLogo
        alt=""
        className="pointer-events-none absolute -right-6 -bottom-10 leading-none opacity-30"
        style={{
          fontSize: '10rem',
          color: 'transparent',
          WebkitTextStroke: '1.5px rgba(255,255,255,0.6)',
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col p-8 xl:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          {badge}
        </span>

        <h2 className="mt-5 max-w-sm text-[28px] leading-[1.15] font-semibold tracking-tight text-white xl:text-[32px]">
          {title} <span className="text-[#FCD34D]">{highlight}</span>
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
          {description}
        </p>

        <div className="relative mt-auto flex flex-1 items-end justify-center pt-6">
          <img
            src="/illustration.png"
            alt=""
            className="animate-in fade-in zoom-in-95 relative z-10 w-full max-w-[240px] drop-shadow-[0_25px_45px_rgba(30,27,75,0.45)] duration-700 xl:max-w-[270px]"
          />

          <GlassCard className="animate-in fade-in slide-in-from-left-4 top-6 left-0 z-20 delay-200 duration-700 fill-mode-both">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <Video className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-[#F59E0B] ring-2 ring-[#4338CA]" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Live classes</p>
              <p className="text-xs text-white/70">Join from anywhere</p>
            </div>
          </GlassCard>

          <GlassCard className="animate-in fade-in slide-in-from-right-4 top-24 right-0 z-20 delay-300 duration-700 fill-mode-both">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Courses & lessons</p>
              <p className="text-xs text-white/70">Always up to date</p>
            </div>
          </GlassCard>

          <GlassCard className="animate-in fade-in slide-in-from-bottom-4 bottom-4 left-4 z-20 delay-500 duration-700 fill-mode-both">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59E0B] text-[#1E1B4B]">
              <MessagesSquare className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold">Chat with your class</p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default SignInShowcase;
