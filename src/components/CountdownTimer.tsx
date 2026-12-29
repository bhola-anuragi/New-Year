import { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

interface CountdownTimerProps {
  previewMidnight: boolean;
  onReachMidnight?: () => void;
}

const TARGET_DATE = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

function computeTimeLeft(): TimeLeft {
  const diff = TARGET_DATE - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, reached: false };
}

export function CountdownTimer({ previewMidnight, onReachMidnight }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeTimeLeft();
      setTimeLeft(next);
      if (next.reached) {
        onReachMidnight?.();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [onReachMidnight]);

  const isCelebrating = previewMidnight || timeLeft.reached;

  const units = [
    { label: 'Days', value: isCelebrating ? 0 : timeLeft.days },
    { label: 'Hours', value: isCelebrating ? 0 : timeLeft.hours },
    { label: 'Minutes', value: isCelebrating ? 0 : timeLeft.minutes },
    { label: 'Seconds', value: isCelebrating ? 0 : timeLeft.seconds },
  ];

  if (isCelebrating) {
    return (
      <div className="animate-celebrate-in mx-auto w-full max-w-3xl rounded-2xl border border-white/15 bg-[#0a0f1c]/70 px-6 py-8 backdrop-blur-md neon-surface-glow md:px-10 md:py-10">
        <p className="text-sm font-medium tracking-wide text-[var(--accent-secondary)]">
          Midnight Celebration · January 1, 2027
        </p>
        <p className="font-display mt-3 text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-tight text-white neon-text-glow">
          Happy New Year 2027
        </p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
          Naya saal mubarak! May 2027 bring calm mornings, bright ideas, and
          unforgettable moments with everyone you love.
        </p>
      </div>
    );
  }

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label="Countdown to New Year 2027"
      className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0b101d]/75 px-4 py-6 backdrop-blur-md transition-colors duration-200 hover:border-[var(--accent)]/40 sm:py-7"
        >
          <span className="font-mono-num text-[clamp(2.25rem,4.6vw,3.5rem)] font-semibold leading-none tracking-tight text-white neon-text-glow">
            {String(unit.value).padStart(2, '0')}
          </span>
          <span className="mt-2.5 text-xs font-medium tracking-wide text-slate-400">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
