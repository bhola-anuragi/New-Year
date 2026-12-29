import { MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Music2, Pause, Play, X } from 'lucide-react';
import { CountdownTimer } from './components/CountdownTimer';
import {
  FireworksCanvas,
  FireworksCanvasHandle,
} from './components/FireworksCanvas';
import { MiniMusicDock } from './components/MiniMusicDock';
import { MusicSection } from './components/MusicSection';
import { WishesSection } from './components/WishesSection';
import { audioEngine } from './lib/audioEngine';
import {
  FireworkIntensity,
  MusicTrack,
  NeonTheme,
  THEME_PALETTES,
} from './types';

const HERO_IMAGE = '/src/assets/images/hero_midnight_2027_1798541528309.jpg';
const CELEBRATION_IMAGE =
  '/src/assets/images/celebration_night_bokeh_1798541527984.jpg';

interface SharedGreeting {
  from: string;
  to: string;
  message: string;
}

function readSharedGreeting(): SharedGreeting | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const from = params.get('from')?.trim();
  const to = params.get('to')?.trim();
  const msg = params.get('msg')?.trim();
  if (from && to && msg) {
    return {
      from: from.slice(0, 40),
      to: to.slice(0, 40),
      message: msg.slice(0, 280),
    };
  }
  return null;
}

export default function App() {
  const fireworksRef = useRef<FireworksCanvasHandle | null>(null);

  const [theme, setTheme] = useState<NeonTheme>('cyan');
  const [intensity, setIntensity] = useState<FireworkIntensity>('festive');
  const [previewMidnight, setPreviewMidnight] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] =
    useState<MusicTrack['id']>('midnight-horizon');
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const [sharedGreeting, setSharedGreeting] = useState<SharedGreeting | null>(
    () => readSharedGreeting()
  );
  const [prefillTo, setPrefillTo] = useState<string | undefined>(undefined);
  const [heroImgError, setHeroImgError] = useState(false);
  const [bokehImgError, setBokehImgError] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    audioEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    audioEngine.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  const handleBurstCount = useCallback((inc: number) => {
    setBurstCount((prev) => prev + inc);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
    } else {
      const ok = audioEngine.start(currentTrack);
      if (ok) {
        setIsPlaying(true);
      }
    }
  }, [isPlaying, currentTrack]);

  const handleSelectTrack = useCallback(
    (trackId: MusicTrack['id']) => {
      setCurrentTrack(trackId);
      if (isPlaying) {
        audioEngine.switchTrack(trackId);
      } else {
        const ok = audioEngine.start(trackId);
        if (ok) setIsPlaying(true);
      }
    },
    [isPlaying]
  );

  const handleLaunchCelebration = useCallback(() => {
    fireworksRef.current?.launchFinale();
    if (sfxEnabled && !muted) {
      audioEngine.playFinaleFanfare();
    }
  }, [sfxEnabled, muted]);

  const handleSingleBurst = useCallback(() => {
    fireworksRef.current?.launchBurst(undefined, undefined, 2);
    if (sfxEnabled && !muted) {
      audioEngine.playFireworkBurstSfx();
    }
  }, [sfxEnabled, muted]);

  const handleVolley = useCallback(() => {
    fireworksRef.current?.launchVolley();
    if (sfxEnabled && !muted) {
      audioEngine.playFireworkBurstSfx();
    }
  }, [sfxEnabled, muted]);

  const handleHeroClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    fireworksRef.current?.launchBurst(xRatio, yRatio, 1);
    if (sfxEnabled && !muted) {
      audioEngine.playFireworkBurstSfx();
    }
  };

  const handleReachMidnight = useCallback(() => {
    if (!previewMidnight) {
      setPreviewMidnight(true);
      fireworksRef.current?.launchFinale();
      if (sfxEnabled && !muted) {
        audioEngine.playFinaleFanfare();
      }
    }
  }, [previewMidnight, sfxEnabled, muted]);

  const handleWishSent = useCallback(() => {
    fireworksRef.current?.launchVolley();
    if (sfxEnabled && !muted) {
      audioEngine.playFireworkBurstSfx();
    }
  }, [sfxEnabled, muted]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar Contract: 3 clean single-line zones */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#06070c]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#countdown"
            className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-white"
          >
            Naya Saal 2027
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#countdown"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              Countdown
            </a>
            <a
              href="#celebration"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              Celebration
            </a>
            <a
              href="#wishes"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              Wishes
            </a>
            <a
              href="#music"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              Music
            </a>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('wishes')}
            className="neon-btn-primary accent-border-focus shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Send a Wish
          </button>
        </div>
      </header>

      <main>
        {/* Personalized Greeting Banner if opened via a shared friend link */}
        {sharedGreeting && (
          <div className="mx-auto max-w-[1200px] px-5 pt-6 sm:px-8">
            <div className="animate-celebrate-in neon-surface-glow relative rounded-2xl border border-[var(--accent)]/40 bg-[#0d1323] p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setSharedGreeting(null)}
                aria-label="Dismiss greeting card"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/8 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="text-xs font-medium tracking-wide text-[var(--accent-secondary)]">
                Personal New Year 2027 Wish · For {sharedGreeting.to}
              </p>
              <p className="font-display mt-3 max-w-2xl text-xl font-semibold leading-snug text-white sm:text-2xl">
                “{sharedGreeting.message}”
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <span className="text-sm text-slate-300">
                  With warmth, <span className="font-semibold text-white">{sharedGreeting.from}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrefillTo(sharedGreeting.from);
                    setSharedGreeting(null);
                    scrollToSection('wishes');
                  }}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Send a wish back to {sharedGreeting.from}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hero Section with Full-Bleed Skyline Backdrop + Interactive Glowing Fireworks */}
        <section
          id="countdown"
          onClick={handleHeroClick}
          className="relative flex min-h-[calc(100vh-4rem)] cursor-crosshair flex-col items-center justify-center overflow-hidden px-5 py-20 sm:px-8"
        >
          {/* Background Image Layer */}
          {!heroImgError ? (
            <img
              src={HERO_IMAGE}
              alt="Midnight city skyline reflecting cyan and gold lights over calm water"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(0,229,255,0.18),transparent_48%),radial-gradient(circle_at_75%_65%,rgba(255,209,102,0.14),transparent_52%),#06070c]"
            />
          )}

          {/* Measured contrast scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06070c]/75 via-[#06070c]/55 to-[#06070c]"
          />

          {/* Soft neon ambient glow aura */}
          <div
            aria-hidden="true"
            className="animate-ambient-drift pointer-events-none absolute left-1/2 top-1/3 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] sm:h-[460px] sm:w-[460px]"
            style={{ backgroundColor: 'rgba(var(--accent-rgb), 0.22)' }}
          />

          {/* Live Glowing Fireworks Canvas */}
          <FireworksCanvas
            ref={fireworksRef}
            theme={theme}
            intensity={intensity}
            celebrationActive={previewMidnight}
            onBurst={handleBurstCount}
          />

          {/* Foreground Content */}
          <div className="relative z-10 mx-auto w-full max-w-4xl text-center">
            <p className="text-xs font-medium tracking-wide text-[var(--accent)] sm:text-sm">
              January 1, 2027 · Click anywhere in the sky for fireworks
            </p>

            <h1 className="font-display mt-4 text-[clamp(2.5rem,5.2vw,4.5rem)] font-bold leading-[1.08] tracking-tight text-white [text-wrap:balance] neon-text-glow">
              {previewMidnight
                ? 'Welcome to 2027'
                : 'Countdown to 2027'}
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Har pal ko celebrate karein — watch the live countdown, light up
              the neon sky, play midnight music, and share New Year wishes with
              friends.
            </p>

            <div className="mt-10">
              <CountdownTimer
                previewMidnight={previewMidnight}
                onReachMidnight={handleReachMidnight}
              />
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLaunchCelebration}
                className="neon-btn-primary accent-border-focus inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold"
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>Launch Celebration</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !previewMidnight;
                  setPreviewMidnight(next);
                  if (next) {
                    fireworksRef.current?.launchFinale();
                    if (sfxEnabled && !muted) {
                      audioEngine.playFinaleFanfare();
                    }
                  }
                }}
                aria-pressed={previewMidnight}
                className="accent-border-focus inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg border border-white/15 bg-[#0a0f1c]/75 px-5 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition-colors hover:border-[var(--accent)]/60 hover:text-white"
              >
                {previewMidnight ? 'Back to Live Timer' : 'Preview Midnight'}
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                className="accent-border-focus inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#0a0f1c]/75 px-5 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition-colors hover:border-[var(--accent)]/60 hover:text-white"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause Music</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Play Music</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Glowing Celebration Studio Section */}
        <section
          id="celebration"
          className="mx-auto w-full max-w-[1200px] scroll-mt-24 border-t border-white/8 px-5 py-20 sm:px-8 lg:py-24"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c111d] lg:col-span-6">
              {!bokehImgError ? (
                <img
                  src={CELEBRATION_IMAGE}
                  alt="Glowing cyan and champagne gold sparkler light trails over a midnight rooftop"
                  referrerPolicy="no-referrer"
                  onError={() => setBokehImgError(true)}
                  className="h-72 w-full object-cover sm:h-80 lg:h-full"
                />
              ) : (
                <div className="flex h-72 w-full items-center justify-center bg-[radial-gradient(circle_at_35%_40%,rgba(0,229,255,0.2),transparent_55%),#0c111d] lg:h-full">
                  <Music2 className="h-12 w-12 text-slate-500" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070c]/85 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span>Active Glow: {THEME_PALETTES[theme].label}</span>
                <span className="font-mono-num">
                  {burstCount} bursts launched
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0c111d] p-6 sm:p-8 lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
                  Neon Controls · Real-Time Canvas
                </p>
                <h2 className="font-display mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-white [text-wrap:balance]">
                  Customize the Celebration Glow
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  Switch the neon lighting mood across the entire site, adjust
                  firework speed, or trigger a skyline finale anytime.
                </p>

                {/* Neon Theme Selector */}
                <div className="mt-7">
                  <span className="mb-2 block text-xs font-medium text-slate-300">
                    Neon Color Theme
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['cyan', 'gold', 'magenta'] as NeonTheme[]).map((key) => {
                      const pal = THEME_PALETTES[key];
                      const active = theme === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setTheme(key)}
                          aria-pressed={active}
                          className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-white/10 text-white'
                              : 'border-white/10 bg-[#070a12] text-slate-400 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: pal.primary }}
                          />
                          <span>{pal.label.split(' ')[1]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Firework Intensity */}
                <div className="mt-6">
                  <span className="mb-2 block text-xs font-medium text-slate-300">
                    Firework Intensity
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#070a12] p-1">
                    {(
                      [
                        { id: 'calm', label: 'Calm' },
                        { id: 'festive', label: 'Festive' },
                        { id: 'finale', label: 'Grand Finale' },
                      ] as { id: FireworkIntensity; label: string }[]
                    ).map((opt) => {
                      const active = intensity === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setIntensity(opt.id)}
                          className={`min-h-[38px] whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-white/14 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-white/8 pt-6">
                <span className="mb-2.5 block text-xs font-medium text-slate-300">
                  Trigger Instant Fireworks
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleSingleBurst();
                      scrollToSection('countdown');
                    }}
                    className="min-h-[42px] whitespace-nowrap rounded-lg border border-white/12 bg-[#070a12] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[var(--accent)]/60 hover:text-white"
                  >
                    Twin Burst
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleVolley();
                      scrollToSection('countdown');
                    }}
                    className="min-h-[42px] whitespace-nowrap rounded-lg border border-white/12 bg-[#070a12] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[var(--accent)]/60 hover:text-white"
                  >
                    Skyline Volley
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleLaunchCelebration();
                      scrollToSection('countdown');
                    }}
                    className="neon-btn-primary accent-border-focus min-h-[42px] whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold"
                  >
                    2027 Finale
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* User Wishes Wall & Send to Friend */}
        <WishesSection onWishSent={handleWishSent} prefillTo={prefillTo} />

        {/* Ambient Background Music Player */}
        <MusicSection
          isPlaying={isPlaying}
          currentTrack={currentTrack}
          volume={volume}
          muted={muted}
          sfxEnabled={sfxEnabled}
          theme={theme}
          onTogglePlay={handleTogglePlay}
          onSelectTrack={handleSelectTrack}
          onVolumeChange={(val) => {
            setVolume(val);
            if (val > 0 && muted) setMuted(false);
          }}
          onToggleMute={() => setMuted((prev) => !prev)}
          onToggleSfx={() => setSfxEnabled((prev) => !prev)}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/8 bg-[#05060a]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="font-display text-base font-bold text-white">
              Naya Saal 2027
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Wishing you peace, warmth, and bright moments throughout 2027.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <a href="#countdown" className="hover:text-white">
              Countdown
            </a>
            <a href="#celebration" className="hover:text-white">
              Celebration
            </a>
            <a href="#wishes" className="hover:text-white">
              Wishes
            </a>
            <a href="#music" className="hover:text-white">
              Music
            </a>
            <span className="text-slate-500">© 2027 Naya Saal</span>
          </div>
        </div>
      </footer>

      <MiniMusicDock
        isPlaying={isPlaying}
        currentTrack={currentTrack}
        muted={muted}
        onTogglePlay={handleTogglePlay}
        onToggleMute={() => setMuted((prev) => !prev)}
      />
    </div>
  );
}
