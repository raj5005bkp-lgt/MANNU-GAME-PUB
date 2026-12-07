import { useCallback, useEffect, useState } from 'react';
import { Text3DFlip } from './Text3DFlip';

export function WelcomeIntro() {
  const [phase, setPhase] = useState<'playing' | 'fading' | 'done'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'playing';
  });

  const dismiss = useCallback(() => {
    setPhase((prev) => (prev === 'done' ? 'done' : 'fading'));
  }, []);

  useEffect(() => {
    if (phase === 'fading') {
      const timer = window.setTimeout(() => setPhase('done'), 320);
      return () => window.clearTimeout(timer);
    }
  }, [phase]);

  // Safety timeout in case animation callback doesn't fire within 2.2s.
  useEffect(() => {
    if (phase !== 'playing') return;
    const safetyTimer = window.setTimeout(() => dismiss(), 2200);
    return () => window.clearTimeout(safetyTimer);
  }, [phase, dismiss]);

  if (phase === 'done') {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 bg-[#0B1120] transition-opacity duration-300 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="region"
      aria-label="Welcome intro"
    >
      <div className="w-full max-w-4xl flex flex-col items-center gap-4">
        <div className="w-full py-4">
          <Text3DFlip
            text="WELCOME"
            color="#01FFC2"
            staggerFrom="center"
            staggerDuration={0.05}
            animation="enter"
            rotateDirection="top"
            tag="div"
            font={{
              fontFamily:
                '"Bricolage Grotesque", "Plus Jakarta Sans", system-ui, sans-serif',
              fontWeight: 600,
              fontSize: 'clamp(2.75rem, 12vw, 7.5rem)',
              letterSpacing: '-0.02em',
              lineHeight: '1em',
              textAlign: 'center',
            }}
            transition={{
              ease: [0.44, 0, 0.56, 1],
              type: 'tween',
              delay: 0,
              duration: 0.4,
            }}
            onComplete={() => {
              window.setTimeout(dismiss, 280);
            }}
          />
        </div>

        <p className="font-display text-sm sm:text-base font-medium tracking-wide text-slate-300">
          Mannu Games
        </p>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="mt-8 px-4 py-2 min-h-[40px] text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-xl transition-colors cursor-pointer"
      >
        Skip
      </button>
    </div>
  );
}
